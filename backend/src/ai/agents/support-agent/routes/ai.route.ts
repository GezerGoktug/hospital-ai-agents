import express from "express";
import asyncHandler from "express-async-handler";
import { getCurrentState, getMessageHistory, askToAgent } from "../controllers/ai.controller";

const router = express.Router();

router.post("/support-agent/ask", asyncHandler(askToAgent));
router.get("/support-agent/messages/thread/:threadId", asyncHandler(getMessageHistory));
router.get("/support-agent/state/thread/:threadId", asyncHandler(getCurrentState));

export default router;

