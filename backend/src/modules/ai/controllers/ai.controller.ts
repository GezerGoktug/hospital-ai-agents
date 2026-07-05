import { Request, Response } from "express";
import ResponseHandler from "../../../shared/utils/response";
import { AiService } from "../services/ai.service";

export const sendMessageChatbot = async (req: Request, res: Response) => {
    const { query, threadId } = req.body;
    ResponseHandler.success(res, 200, await AiService.sendMessageChatbot(query, threadId));
}

export const getMessageHistory = async (req: Request, res: Response) => {
    const threadId = req.params.threadId as string;
    ResponseHandler.success(res, 200, await AiService.getMessageHistory(threadId));
}