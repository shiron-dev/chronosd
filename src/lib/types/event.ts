import { z } from "zod";

export const EventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  duration: z.number(), // 所要時間（分）
  organizerId: z.string(),
  participants: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      email: z.string(),
      response: z.enum(["pending", "accepted", "declined"]).default("pending"),
    })
  ),
  candidateDates: z.array(
    z.object({
      start: z.date(),
      end: z.date(),
      selectedBy: z.array(z.string()).default([]),
    })
  ),
  status: z.enum(["draft", "pending", "tentative", "confirmed", "cancelled"]),
  responseDeadline: z.date().nullable().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export type Event = z.infer<typeof EventSchema>;

export const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  googleCalendarId: z.string().optional(),
  respectedCalendars: z.array(z.string()).default([]),
  defaultAvailability: z
    .object({
      days: z.array(z.number()), // 0-6 (Sunday-Saturday)
      startTime: z.string(), // HH:mm format
      endTime: z.string(), // HH:mm format
    })
    .optional(),
  allDayEventHandling: z.enum(["ignore", "block"]).default("block"),
});

export type User = z.infer<typeof UserSchema>;
