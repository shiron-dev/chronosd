import { useState, useCallback } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  getDocs,
  getDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase/config";
import { Event, EventSchema } from "@/lib/types/event";
import { useAuth } from "./useAuth";

export const useEvent = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const getEvent = useCallback(async (eventId: string): Promise<Event> => {
    try {
      setLoading(true);
      const eventRef = doc(db, "events", eventId);
      const eventSnap = await getDoc(eventRef);

      if (!eventSnap.exists()) {
        throw new Error("イベントが見つかりません");
      }

      const eventData = eventSnap.data();
      return {
        id: eventSnap.id,
        ...eventData,
        createdAt: eventData.createdAt?.toDate(),
        updatedAt: eventData.updatedAt?.toDate(),
        responseDeadline: eventData.responseDeadline?.toDate(),
        candidateDates: eventData.candidateDates?.map((date: any) => ({
          ...date,
          start: date.start.toDate(),
          end: date.end.toDate(),
        })),
      } as Event;
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const createEvent = useCallback(
    async (event: Omit<Event, "id" | "createdAt" | "updatedAt">) => {
      if (!user) {
        throw new Error("ユーザーが認証されていません");
      }

      try {
        setLoading(true);
        const eventData = {
          ...event,
          organizerId: user.uid,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        const docRef = await addDoc(collection(db, "events"), eventData);
        return docRef.id;
      } catch (error) {
        setError(error as Error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    [user]
  );

  const updateEvent = useCallback(
    async (eventId: string, event: Partial<Event>) => {
      try {
        setLoading(true);
        const eventRef = doc(db, "events", eventId);
        await updateDoc(eventRef, {
          ...event,
          updatedAt: new Date(),
        });
      } catch (error) {
        setError(error as Error);
        throw error;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const deleteEvent = useCallback(async (eventId: string) => {
    try {
      setLoading(true);
      await deleteDoc(doc(db, "events", eventId));
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const getEventsByOrganizer = useCallback(async (organizerId: string) => {
    try {
      setLoading(true);
      const q = query(
        collection(db, "events"),
        where("organizerId", "==", organizerId)
      );
      const querySnapshot = await getDocs(q);
      const events = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
          responseDeadline: data.responseDeadline?.toDate(),
          candidateDates: data.candidateDates?.map((date: any) => ({
            ...date,
            start: date.start.toDate(),
            end: date.end.toDate(),
          })),
        } as Event;
      });
      return events;
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const getEventsByParticipant = useCallback(async (participantId: string) => {
    try {
      setLoading(true);
      const q = query(
        collection(db, "events"),
        where("participants", "array-contains", { id: participantId })
      );
      const querySnapshot = await getDocs(q);
      const events = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate(),
          updatedAt: data.updatedAt?.toDate(),
          responseDeadline: data.responseDeadline?.toDate(),
          candidateDates: data.candidateDates?.map((date: any) => ({
            ...date,
            start: date.start.toDate(),
            end: date.end.toDate(),
          })),
        } as Event;
      });
      return events;
    } catch (error) {
      setError(error as Error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading,
    error,
    getEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    getEventsByOrganizer,
    getEventsByParticipant,
  };
};
