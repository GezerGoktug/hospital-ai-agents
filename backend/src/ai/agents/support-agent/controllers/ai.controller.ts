import { Request, Response } from "express";
import ResponseHandler from "../../../../shared/utils/response";
import { AiService } from "../services/ai.service";
import { createError } from "../../../../shared/utils/error";

export const askToAgent = async (req: Request, res: Response) => {
    const { query, threadId } = req.body;
    if (query.trim().length < 2) {
        ResponseHandler.error(res, 400, createError<string>(req, "Query field must be least 2 character length."));
        return;
    }
    try {
        const streaming = await AiService.askToAgent(query, threadId);

        await ResponseHandler.streamer(res, streaming.eventStream, streaming.configs);
    }
    catch (error) {
        if (error instanceof Error)
            ResponseHandler.error(res, 500, createError<string>(req, error.message));
    }
}

export const getMessageHistory = async (req: Request, res: Response) => {
    const threadId = req.params.threadId as string;
    ResponseHandler.success(res, 200, await AiService.getMessageHistory(threadId));
}

export const getCurrentState = async (req: Request, res: Response) => {
    const threadId = req.params.threadId as string;
    ResponseHandler.success(res, 200, await AiService.getCurrentState(threadId));
}