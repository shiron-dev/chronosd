"use client";

import { useState, useCallback } from "react";
import { useAuth } from "./useAuth";

interface Calendar {
  id: string;
  summary: string;
  primary?: boolean;
}

interface TimeSlot {
  start: Date;
  end: Date;
}

interface FreeBusyResponse {
  calendars: {
    [key: string]: {
      busy: Array<{
        start: string;
        end: string;
      }>;
    };
  };
}

interface ErrorResponse {
  message: string;
}

export const useGoogleCalendar = () => {
  const { user, getAccessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getCalendarList = useCallback(async (): Promise<Calendar[]> => {
    if (!user) {
      throw new Error("ユーザーが認証されていません");
    }

    try {
      setLoading(true);
      setError(null);

      const accessToken = await getAccessToken();
      const response = await fetch("/api/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          action: "getCalendarList",
        }),
      });

      if (!response.ok) {
        const errorData = (await response.json()) as ErrorResponse;
        throw new Error(
          errorData.message || "カレンダー一覧の取得に失敗しました"
        );
      }

      return await response.json();
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, [user, getAccessToken]);

  const getFreeTimeSlots = useCallback(
    async (
      startDate: Date,
      endDate: Date,
      calendarIds: string[],
      durationMinutes: number = 30
    ): Promise<TimeSlot[]> => {
      if (!user) {
        throw new Error("ユーザーが認証されていません");
      }

      if (!startDate || !endDate) {
        throw new Error("開始日時と終了日時を指定してください");
      }

      if (!calendarIds.length) {
        throw new Error("カレンダーIDを指定してください");
      }

      try {
        setLoading(true);
        setError(null);

        const accessToken = await getAccessToken();
        const response = await fetch("/api/calendar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            action: "getFreeBusy",
            timeMin: startDate.toISOString(),
            timeMax: endDate.toISOString(),
            calendarIds,
          }),
        });

        if (!response.ok) {
          const errorData = (await response.json()) as ErrorResponse;
          throw new Error(errorData.message || "空き時間の取得に失敗しました");
        }

        const freeBusyData = (await response.json()) as FreeBusyResponse;
        const busySlots = Object.values(freeBusyData.calendars)
          .flatMap((calendar) => calendar.busy)
          .map((slot) => ({
            start: new Date(slot.start),
            end: new Date(slot.end),
          }))
          .sort((a, b) => a.start.getTime() - b.start.getTime());

        // 空き時間の最大区間を計算
        const freeSlots: TimeSlot[] = [];
        let currentStart = new Date(startDate);

        for (const busySlot of busySlots) {
          if (busySlot.start > currentStart) {
            const duration = busySlot.start.getTime() - currentStart.getTime();
            if (duration >= durationMinutes * 60 * 1000) {
              freeSlots.push({
                start: new Date(currentStart),
                end: new Date(busySlot.start),
              });
            }
          }
          currentStart = new Date(
            Math.max(currentStart.getTime(), busySlot.end.getTime())
          );
        }

        // 最後の空き時間を追加
        if (currentStart < endDate) {
          const duration = endDate.getTime() - currentStart.getTime();
          if (duration >= durationMinutes * 60 * 1000) {
            freeSlots.push({
              start: new Date(currentStart),
              end: new Date(endDate),
            });
          }
        }

        return freeSlots;
      } catch (error) {
        setError(error as Error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user, getAccessToken]
  );

  const createEvent = useCallback(
    async (
      calendarId: string,
      event: {
        summary: string;
        description?: string;
        start: { dateTime: string };
        end: { dateTime: string };
        attendees?: { email: string }[];
      }
    ) => {
      if (!user) {
        throw new Error("ユーザーが認証されていません");
      }

      try {
        setLoading(true);
        setError(null);

        const accessToken = await getAccessToken();
        const response = await fetch("/api/calendar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            action: "createEvent",
            calendarId,
            event,
          }),
        });

        if (!response.ok) {
          const errorData = (await response.json()) as ErrorResponse;
          throw new Error(errorData.message || "イベントの作成に失敗しました");
        }

        return await response.json();
      } catch (error) {
        setError(error as Error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user, getAccessToken]
  );

  return {
    loading,
    error,
    getCalendarList,
    getFreeTimeSlots,
    createEvent,
  };
};
