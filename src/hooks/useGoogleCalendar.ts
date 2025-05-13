"use client";

import { useState } from "react";
import { Event } from "@/lib/types/event";
import { useAuth } from "./useAuth";

export const useGoogleCalendar = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getAccessToken = async () => {
    if (!user) {
      throw new Error("User is not authenticated");
    }
    return user.getIdToken();
  };

  const createCalendarEvent = async (event: Event) => {
    try {
      setLoading(true);
      const accessToken = await getAccessToken();
      const response = await fetch("/api/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "createEvent",
          accessToken,
          event,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create calendar event");
      }

      return await response.json();
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getFreeBusy = async (
    timeMin: Date,
    timeMax: Date,
    calendarIds: string[]
  ) => {
    try {
      setLoading(true);
      const accessToken = await getAccessToken();
      const response = await fetch("/api/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "getFreeBusy",
          accessToken,
          timeMin,
          timeMax,
          calendarIds,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to get free/busy information");
      }

      return await response.json();
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const getCalendarList = async () => {
    try {
      setLoading(true);
      const accessToken = await getAccessToken();
      const response = await fetch("/api/calendar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          action: "getCalendarList",
          accessToken,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to get calendar list");
      }

      return await response.json();
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    error,
    createCalendarEvent,
    getFreeBusy,
    getCalendarList,
  };
};
