import { type BaseMessage, HumanMessage } from "@langchain/core/messages";

export const getShortestHumanMessage = (messages: BaseMessage[]) => {
    return [...messages].reverse().find(msg => msg instanceof HumanMessage);
}

export const makeContentString = (message: BaseMessage) => {
    if (typeof message.content === "string") {
        return message;
    }

    let flattenedString = "";
    if (Array.isArray(message.content)) {
        flattenedString = message.content
            .filter((item: any) => item.type === "text")
            .map((item: any) => item.text || "")
            .join("");

        const MessageClass = message.constructor as any;
        return new MessageClass({
            ...message,
            content: flattenedString,
            id: message.id
        });
    };
}

export const parseAgentJSONContent = (message: BaseMessage) => {
    const content = message.content;
    let rawText = "";

    if (Array.isArray(content)) {
        rawText = content
            .filter((item) => item.type === "text")
            .map((item) => item.text || "")
            .join("\n");
    }
    else if (typeof content === "string") {
        rawText = content;
    } else {
        console.warn("Beklenmeyen content tipi:", typeof content);
        return null;
    }

    if (!rawText || rawText.trim() === "") {
        console.warn("AI boş bir mesaj döndü (content boş). İşlem iptal edildi.");
        return null;
    }

    try {
        const content = rawText.replace(/```json\s*/g, "").replace(/```\s*/g, "");

        return JSON.parse(content);

    } catch (error) {
        console.error("JSON Parse Hatası! AI hatalı format döndü.", rawText);
        return null;
    }
};