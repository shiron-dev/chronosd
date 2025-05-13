import { NextResponse } from "next/server";
import { google } from "googleapis";
import { OAuth2Client } from "google-auth-library";

interface Event {
  title: string;
  description?: string;
  candidateDates: Array<{
    start: Date;
    end: Date;
  }>;
  participants: Array<{
    email: string;
    response: string;
  }>;
}

interface FreeBusyParams {
  timeMin: string;
  timeMax: string;
  calendarIds: string[];
}

interface CalendarRequestBody {
  action: "createEvent" | "getFreeBusy" | "getCalendarList";
  event?: Event;
  timeMin?: string;
  timeMax?: string;
  calendarIds?: string[];
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CalendarRequestBody;
    const { action, ...params } = body;
    const authHeader = request.headers.get("Authorization");

    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Access token is required" },
        { status: 401 }
      );
    }

    const accessToken = authHeader.split(" ")[1];

    const oauth2Client = new OAuth2Client(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.GOOGLE_REDIRECT_URI
    );

    oauth2Client.setCredentials({
      access_token: accessToken,
    });

    const calendar = google.calendar({ version: "v3", auth: oauth2Client });

    switch (action) {
      case "createEvent": {
        const { event } = params as { event: Event };
        const response = await calendar.events.insert({
          calendarId: "primary",
          requestBody: {
            summary: event.title,
            description: event.description,
            start: {
              dateTime: event.candidateDates[0].start.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            end: {
              dateTime: event.candidateDates[0].end.toISOString(),
              timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            },
            attendees: event.participants.map((participant) => ({
              email: participant.email,
              responseStatus:
                participant.response === "accepted"
                  ? "accepted"
                  : "needsAction",
            })),
          },
        });
        return NextResponse.json(response.data);
      }

      case "getFreeBusy": {
        const { timeMin, timeMax, calendarIds } = params as FreeBusyParams;
        const freeBusyResponse = await calendar.freebusy.query({
          requestBody: {
            timeMin,
            timeMax,
            items: calendarIds.map((id) => ({ id })),
          },
        });
        return NextResponse.json(freeBusyResponse.data);
      }

      case "getCalendarList": {
        const calendarListResponse = await calendar.calendarList.list();
        return NextResponse.json(calendarListResponse.data.items);
      }

      default:
        return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }
  } catch (error) {
    console.error("Calendar API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
