import { Request, Response } from "express";
import Doctor from "../../ai/models/doctor.model";
import { google } from "googleapis";

export const authorizeCalendar = async (_req: Request, res: Response) => {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.API_URL}/api/connectors/google-calendar/callback`
    );

    const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: ['https://www.googleapis.com/auth/calendar.events']
    });

    res.redirect(url);
}

export const callbackAuthorizeCalendar = async (req: Request, res: Response) => {
    const { code } = req.query;

    if (!code || typeof code !== 'string') {
        res.status(400).send('Not found Google Authorize Code or not verified');
        return;
    }
    try {

        const oauth2Client = new google.auth.OAuth2(
            process.env.GOOGLE_CLIENT_ID,
            process.env.GOOGLE_CLIENT_SECRET,
            `${process.env.API_URL}/api/connectors/google-calendar/callback`
        );

        const { tokens } = await oauth2Client.getToken(code);

        await Doctor.findByIdAndUpdate(
            "69fc6e4eaab0a35c91deaaa7",
            {
                metadata: {
                    refreshToken: tokens.refresh_token
                }
            }
        );

        res.status(200).send('Successfully authorized for Google Calendar');
    } catch (error) {
        res.status(500).send('Connection failed');
    }
}