import express from "express";
import asyncHandler from "express-async-handler";
import { getMessageHistory, sendMessageChatbot } from "../controllers/ai.controller";

const router = express.Router();

router.post("/send", asyncHandler(sendMessageChatbot));
router.get("/messages/thread/:threadId", asyncHandler(getMessageHistory));

export default router;

