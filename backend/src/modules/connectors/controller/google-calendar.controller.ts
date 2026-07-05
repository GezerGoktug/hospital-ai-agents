import { Request, Response } from "express";
import { GoogleCalendarService } from "../services/google-calendar.service";

export const authorizeGoogleCalendar = async (_req: Request, res: Response) => {
    res.redirect(await GoogleCalendarService.authorizeGoogleCalendar());
}

export const callbackAuthorizeGoogleCalendar = async (req: Request, res: Response) => {
    const { code } = req.query;

    if (!code || typeof code !== 'string') {
        res.status(400).send('Not found Google Authorize Code or not verified');
        return;
    }
    try {
        const response = await GoogleCalendarService.callbackAuthorizeGoogleCalendar(code);
        res.status(200).send(response.message);
    } catch (error) {
        if (error instanceof Error)
            res.status(500).send(error.message);
    }
}