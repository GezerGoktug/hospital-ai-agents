import express from "express";
import asyncHandler from "express-async-handler";
import { getCurrentState, getMessageHistory, sendMessageChatbot } from "../controllers/ai.controller";

const router = express.Router();

router.post("/send", asyncHandler(sendMessageChatbot));
router.get("/messages/thread/:threadId", asyncHandler(getMessageHistory));
router.get("/state/thread/:threadId", asyncHandler(getCurrentState));

export default router;

