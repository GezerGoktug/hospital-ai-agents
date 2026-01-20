import express from "express";
import asyncHandler from "express-async-handler";
import { sendMessageChatbot } from "../controllers/ai.controller";

const router = express.Router();

router.post("/send", asyncHandler(sendMessageChatbot));

export default router;

