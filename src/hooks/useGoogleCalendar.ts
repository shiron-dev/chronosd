"use client";

import { useState, useCallback } from "react";
import { useAuth } from "./useAuth";

interface Calendar {
  id: string;
  summary: string;
  primary?: boolean;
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

  const getFreeBusy = useCallback(
    async (
      startDate: Date,
      endDate: Date,
      calendarIds: string[]
    ): Promise<FreeBusyResponse> => {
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
            action: "getFreeBusy",
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString(),
            calendarIds,
          }),
        });

        if (!response.ok) {
          const errorData = (await response.json()) as ErrorResponse;
          throw new Error(errorData.message || "空き時間の取得に失敗しました");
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
    getFreeBusy,
    createEvent,
  };
};
