import { google } from "googleapis";
import { connectionRepository } from "../repositories";


export class GoogleCalendarService {
    public static async authorizeGoogleCalendar() {
        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            `${process.env.API_URL}/api/connectors/google-calendar/callback`
        );

        const url = oauth2Client.generateAuthUrl({
            access_type: 'offline',
            prompt: 'consent',
            include_granted_scopes: true,
            scope: [
                'https://www.googleapis.com/auth/calendar.events',
                'https://www.googleapis.com/auth/userinfo.email'
            ]
        });

        return url;
    }

    public static async callbackAuthorizeGoogleCalendar(code: string) {
        try {
            const oauth2Client = new google.auth.OAuth2(
                process.env.GOOGLE_CLIENT_ID,
                process.env.GOOGLE_CLIENT_SECRET,
                `${process.env.API_URL}/api/connectors/google-calendar/callback`
            );

            const { tokens } = await oauth2Client.getToken(code);

            oauth2Client.setCredentials(tokens);

            const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });

            const { data } = await oauth2.userinfo.get();

            const refreshTokenInfo: { refreshToken?: string } = {};

            if (tokens.refresh_token) {
                refreshTokenInfo.refreshToken = tokens.refresh_token;
            }

            await connectionRepository.findOneAndUpdate(
                { email: data.email },
                {
                    accessToken: tokens.access_token,
                    ...refreshTokenInfo,
                    email: data.email,
                    scopes: tokens.scope
                },
                { upsert: true }
            );

            return { message: "Successfully authorized for Google Calendar" }
        } catch (error) {
            console.log("Connection Error: ", error);
            throw new Error("Connection failed");
        }
    }

}  