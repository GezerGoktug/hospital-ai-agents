import express from "express"
import asyncHandler from "express-async-handler"
import { getAppointmentsById } from "../controllers/appointment.controller";

const router = express.Router();

router.get("/list/:id", asyncHandler(getAppointmentsById));

export default router;