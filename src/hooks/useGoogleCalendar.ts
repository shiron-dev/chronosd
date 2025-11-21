"use client";

import { useState, useCallback } from "react";
import { useAuth } from "./useAuth";
import { TimeSlot } from "@/lib/types/timeSlot";
import {
  startOfDay,
  endOfDay,
  eachDayOfInterval,
  isWithinInterval,
} from "date-fns";
import { CalendarEvent } from "@/components/WeeklyCalendarView";

interface Calendar {
  id: string;
  summary: string;
  primary?: boolean;
}

interface FreeBusyResponse {
  timeMin: string;
  timeMax: string;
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
  error?: string;
}

export const useGoogleCalendar = () => {
  const { user, getAccessToken } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [calendars, setCalendars] = useState<Calendar[]>([]);
  const [freeTimeSlots, setFreeTimeSlots] = useState<TimeSlot[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const getCalendarList = useCallback(async () => {
    if (!user) {
      setError("ログインが必要です");
      return;
    }

    setLoading(true);
    setError(null);

    try {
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
          errorData.error || "カレンダーリストの取得に失敗しました"
        );
      }
      const data = (await response.json()) as Calendar[];
      setCalendars(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "予期せぬエラーが発生しました"
      );
    } finally {
      setLoading(false);
    }
  }, [user, getAccessToken]);

  const getEvents = useCallback(
    async (calendarIds: string[], startDate: Date, endDate: Date) => {
      if (!user) {
        setError("ログインが必要です");
        return;
      }
      if (!startDate || !endDate) {
        setError("開始日と終了日を指定してください");
        return;
      }
      if (calendarIds.length === 0) {
        setError("カレンダーを選択してください");
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const accessToken = await getAccessToken();
        const response = await fetch("/api/calendar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            action: "getEvents",
            calendarIds,
            timeMin: startDate.toISOString(),
            timeMax: endDate.toISOString(),
          }),
        });
        if (!response.ok) {
          const errorData = (await response.json()) as ErrorResponse;
          throw new Error(errorData.error || "予定の取得に失敗しました");
        }
        const data = (await response.json()) as any[];
        // 複数カレンダー分をまとめて配列化
        const allEvents: CalendarEvent[] = [];
        for (const calEvents of data) {
          for (const ev of calEvents) {
            allEvents.push({
              id: ev.id,
              title: ev.summary || "(無題)",
              start: ev.start.dateTime || ev.start.date,
              end: ev.end.dateTime || ev.end.date,
            });
          }
        }
        setEvents(allEvents);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "予期せぬエラーが発生しました"
        );
      } finally {
        setLoading(false);
      }
    },
    [user, getAccessToken]
  );

  const getFreeTimeSlots = useCallback(
    async (calendarIds: string[], startDate: Date, endDate: Date) => {
      if (!user) {
        setError("ログインが必要です");
        return;
      }

      if (!startDate || !endDate) {
        setError("開始日と終了日を指定してください");
        return;
      }

      if (calendarIds.length === 0) {
        setError("カレンダーを選択してください");
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const accessToken = await getAccessToken();
        const response = await fetch("/api/calendar", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            action: "getFreeBusy",
            calendarIds,
            timeMin: startDate.toISOString(),
            timeMax: endDate.toISOString(),
          }),
        });

        if (!response.ok) {
          const errorData = (await response.json()) as ErrorResponse;
          throw new Error(errorData.error || "空き時間の取得に失敗しました");
        }

        const data = (await response.json()) as FreeBusyResponse;
        const busySlots = Object.values(data.calendars).flatMap(
          (calendar) => calendar.busy
        );

        // 全日の空き時間を検出
        const allDays = eachDayOfInterval({ start: startDate, end: endDate });
        const freeDays = allDays.filter((day) => {
          const dayStart = startOfDay(day);
          const dayEnd = endOfDay(day);
          return !busySlots.some((busy) => {
            const busyStart = new Date(busy.start);
            const busyEnd = new Date(busy.end);
            return (
              isWithinInterval(busyStart, { start: dayStart, end: dayEnd }) ||
              isWithinInterval(busyEnd, { start: dayStart, end: dayEnd }) ||
              (busyStart <= dayStart && busyEnd >= dayEnd)
            );
          });
        });

        // 全日の空き時間をTimeSlotに変換
        const fullDaySlots = freeDays.map((day) => ({
          start: startOfDay(day).toISOString(),
          end: endOfDay(day).toISOString(),
        }));

        setFreeTimeSlots(fullDaySlots);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "予期せぬエラーが発生しました"
        );
      } finally {
        setLoading(false);
      }
    },
    [user, getAccessToken]
  );

  const createEvent = useCallback(
    async (calendarId: string, summary: string, start: Date, end: Date) => {
      if (!user) {
        setError("ログインが必要です");
        return;
      }

      setLoading(true);
      setError(null);

      try {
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
            summary,
            start: start.toISOString(),
            end: end.toISOString(),
          }),
        });

        if (!response.ok) {
          const errorData = (await response.json()) as ErrorResponse;
          throw new Error(errorData.error || "イベントの作成に失敗しました");
        }

        return await response.json();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "予期せぬエラーが発生しました"
        );
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [user, getAccessToken]
  );

  return {
    loading,
    error,
    calendars,
    freeTimeSlots,
    events,
    getCalendarList,
    getFreeTimeSlots,
    getEvents,
    createEvent,
    setEvents,
  };
};
