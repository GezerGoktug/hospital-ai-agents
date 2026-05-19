import { google } from "googleapis";

interface IEventGoogleCalendar {
    summary: string,
    location: string,
    description: string,
    start: {
        dateTime: string,
        timeZone: string,
    },
    end: {
        dateTime: string,
        timeZone: string,
    },
    attendees: { email: string }[],
}

interface Credentials {
    refresh_token?: string | null;
    expiry_date?: number | null;
    access_token?: string | null;
    token_type?: string | null;
    id_token?: string | null;
    scope?: string;
}

const sendEventAtGoogleCalendar = async ({ event, eventOptions, oauth2Credentials }: { event: IEventGoogleCalendar, eventOptions?: object, oauth2Credentials: Credentials }) => {

    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.API_URL}/api/connectors/google-calendar/callback`
    )

    oauth2Client.setCredentials(oauth2Credentials);

    try {
        const calendar = google.calendar({ version: 'v3', auth: oauth2Client });


        return await calendar.events.insert({
            calendarId: 'primary',
            requestBody: event,
            sendUpdates: 'all',
            ...eventOptions
        });

    } catch (error) {
        console.log("Google Calendar Api Error: ", error);
        throw new Error("When create event at google calendar, error occurred")

    }

}

export { sendEventAtGoogleCalendar }