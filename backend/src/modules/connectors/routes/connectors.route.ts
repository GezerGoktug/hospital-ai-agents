import express from "express";
import asyncHandler from "express-async-handler";
import { authorizeGoogleCalendar, callbackAuthorizeGoogleCalendar } from "../controller/google-calendar.controller";

const router = express.Router();

// google calendar
router.get("/google-calendar/authorize", asyncHandler(authorizeGoogleCalendar));
router.get("/google-calendar/callback", asyncHandler(callbackAuthorizeGoogleCalendar));

export default router;