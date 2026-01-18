import { Request,Response } from "express";
import ResponseHandler from "../../../shared/utils/response";
import { AiService } from "../services/ai.service";

export const sendMessageChatbot = async (req:Request,res:Response) => {
    ResponseHandler.success(res,200,AiService.sendMessageChatbot());
}