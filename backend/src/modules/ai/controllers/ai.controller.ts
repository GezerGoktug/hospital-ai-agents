import { Request, Response } from "express";
import ResponseHandler from "../../../shared/utils/response";
import { AiService } from "../services/ai.service";
import { createError } from "../../../shared/utils/error";

export const sendMessageChatbot = async (req: Request, res: Response) => {
    const { query, threadId } = req.body;
    if (query.trim().length < 2) {
        ResponseHandler.error(res, 200, createError<string>(req, "Query field must be least 2 character length."));
        return;
    }
    try {
        const response = await AiService.sendMessageChatbot(query, threadId);
        ResponseHandler.success(res, 200, response);
    }
    catch (error) {
        if (error instanceof Error)
            ResponseHandler.error(res, 200, createError<string>(req, error.message));
    }
}

export const getMessageHistory = async (req: Request, res: Response) => {
    const threadId = req.params.threadId as string;
    ResponseHandler.success(res, 200, await AiService.getMessageHistory(threadId));
}

export const getAgentCurrentState = async (req: Request, res: Response) => {
    const threadId = req.params.threadId as string;
    ResponseHandler.success(res, 200, await AiService.getCurrentState(threadId));
}