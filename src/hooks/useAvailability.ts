"use client";

import { useState, useCallback } from "react";
import { useGoogleCalendar } from "./useGoogleCalendar";
import { useAuth } from "./useAuth";

interface TimeSlot {
  start: Date;
  end: Date;
}

export const useAvailability = () => {
  const { user } = useAuth();
  const { getFreeBusy, getCalendarList } = useGoogleCalendar();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getAvailableTimeSlots = useCallback(
    async (
      startDate: Date,
      endDate: Date,
      duration: number
    ): Promise<TimeSlot[]> => {
      if (!user) {
        throw new Error("ユーザーが認証されていません");
      }

      try {
        setLoading(true);
        setError(null);

        // カレンダー一覧を取得
        const calendars = await getCalendarList();
        const calendarIds = calendars.map((cal) => cal.id);

        // 空き時間を取得
        const freeBusy = await getFreeBusy(startDate, endDate, calendarIds);

        // 空き時間から候補時間を生成
        const timeSlots: TimeSlot[] = [];
        const busySlots = freeBusy.calendars?.[calendarIds[0]]?.busy || [];

        // 開始日時から終了日時まで30分単位でチェック
        let currentTime = new Date(startDate);
        while (currentTime < endDate) {
          const slotEnd = new Date(currentTime.getTime() + duration * 60000);

          // この時間帯が空いているかチェック
          const isAvailable = !busySlots.some((busy) => {
            const busyStart = new Date(busy.start);
            const busyEnd = new Date(busy.end);
            return (
              (currentTime >= busyStart && currentTime < busyEnd) ||
              (slotEnd > busyStart && slotEnd <= busyEnd) ||
              (currentTime <= busyStart && slotEnd >= busyEnd)
            );
          });

          if (isAvailable) {
            timeSlots.push({
              start: new Date(currentTime),
              end: new Date(slotEnd),
            });
          }

          // 30分進める
          currentTime = new Date(currentTime.getTime() + 30 * 60000);
        }

        return timeSlots;
      } catch (error) {
        setError(error as Error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user, getFreeBusy, getCalendarList]
  );

  return {
    loading,
    error,
    getAvailableTimeSlots,
  };
};
