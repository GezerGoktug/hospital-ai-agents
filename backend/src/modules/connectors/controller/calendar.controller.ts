import { Request, Response } from "express";
import { google } from "googleapis";
import { Connection } from "../models/connection.model";

export const authorizeCalendar = async (_req: Request, res: Response) => {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_CLIENT_SECRET,
        `${process.env.API_URL}/api/connectors/google-calendar/callback`
    );

    const url = oauth2Client.generateAuthUrl({
        access_type: 'offline',
        prompt: 'consent',
        scope: [
            'https://www.googleapis.com/auth/calendar.events',
            'https://www.googleapis.com/auth/userinfo.email'
        ]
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

        oauth2Client.setCredentials(tokens);

        const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });

        const { data } = await oauth2.userinfo.get();

        const refreshTokenInfo: { refreshToken?: string } = {};

        if (tokens.refresh_token) {
            refreshTokenInfo.refreshToken = tokens.refresh_token;
        }

        await Connection.findOneAndUpdate(
            { email: data.email },
            {
                accessToken: tokens.access_token,
                ...refreshTokenInfo,
                email: data.email,
                $addToSet: {
                    scopes: tokens.scope
                },
            },
            { upsert: true }
        );

        res.status(200).send('Successfully authorized for Google Calendar');
    } catch (error) {
        console.log("Connection Error: ", error);
        res.status(500).send('Connection failed');
    }
}