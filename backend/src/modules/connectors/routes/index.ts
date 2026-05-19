import express from "express";
import asyncHandler from "express-async-handler";
import { authorizeCalendar, callbackAuthorizeCalendar } from "../controller/calendar.controller";

const router = express.Router();

router.get("/google-calendar/authorize", asyncHandler(authorizeCalendar));
router.get("/google-calendar/callback", asyncHandler(callbackAuthorizeCalendar));

export default router;

