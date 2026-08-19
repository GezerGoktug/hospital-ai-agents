import { type BaseMessage, HumanMessage } from "@langchain/core/messages";
import { DepartmentType } from "../types";

export const getShortestHumanMessage = (messages: BaseMessage[]) => {
    return [...messages].reverse().find(msg => msg instanceof HumanMessage);
}

export const getDepartmentByInputDepartmentName = (department: DepartmentType | undefined) => {
    switch (department) {
        case "EYE":
            return "Eye";
        case "DENTAL":
            return "Dental";
    }
}

export const getDepartmentEmail = (department: DepartmentType | undefined) => {
    switch (department) {
        case "EYE":
            return process.env.EYE_DEPARTMENT_EMAIL;
        case "DENTAL":
            return process.env.DENTAL_DEPARTMENT_EMAIL;
    }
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

function sanitizeRawControlCharacters(jsonString: string): string {
    let insideString = false;
    let escaped = false;
    let result = "";

    for (let i = 0; i < jsonString.length; i++) {
        const char = jsonString[i];

        if (char === '\\' && !escaped) {
            escaped = true;
            result += char;
            continue;
        }

        if (char === '"' && !escaped) {
            insideString = !insideString;
        }

        if (insideString) {
            if (char === '\n') {
                result += '\\n';
            } else if (char === '\r') {
                result += '\\r';
            } else if (char === '\t') {
                result += '\\t';
            } else {
                result += char;
            }
        } else {
            result += char;
        }

        escaped = false;
    }

    return result;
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

        let cleanText = rawText.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();

        const firstBrace = cleanText.indexOf("{");
        const lastBrace = cleanText.lastIndexOf("}");

        if (firstBrace === -1 || lastBrace === -1) {
            return { message: rawText };
        }

        cleanText = cleanText.substring(firstBrace, lastBrace + 1);

        cleanText = sanitizeRawControlCharacters(cleanText);

        cleanText = cleanText.replace(/[\u00A0\u200B]/g, " ");

        return JSON.parse(cleanText);

    } catch (error) {
        console.error("JSON Parse Hatası! AI hatalı format döndü.", rawText);
        return null;
    }
};

export function filterMessagesForLLM(messages: BaseMessage[], maxHistory: number = 15): BaseMessage[] {
    if (messages.length <= maxHistory) return messages;

    const result: BaseMessage[] = [];
    let i = messages.length - 1;

    while (i >= 0 && result.length < maxHistory) {
        const msg = messages[i];

        if (msg._getType() === "tool") {
            const group: BaseMessage[] = [];

            while (i >= 0 && messages[i]._getType() === "tool") {
                group.unshift(messages[i]);
                i--;
            }

            if (i >= 0 && messages[i]._getType() === "ai") {
                group.unshift(messages[i]);
                i--;
            }

            if (i >= 0 && messages[i]._getType() === "human") {
                group.unshift(messages[i]);
                i--;
            }

            result.unshift(...group);

        } else if (msg._getType() === "ai") {
            const group: BaseMessage[] = [msg];
            i--;

            if (i >= 0 && messages[i]._getType() === "human") {
                group.unshift(messages[i]);
                i--;
            }
            result.unshift(...group);

        } else {
            result.unshift(msg);
            i--;
        }
    }

    if (result.length > 0 && result[0]._getType() !== "human" && result[0]._getType() !== "system") {
        result.unshift(new HumanMessage("..."));
    }

    return result;
}

export function findIncompleteEscapeTailLength(s: string): number {
    const uEscapeMatch = s.match(/\\u[0-9a-fA-F]{0,3}$/);
    if (uEscapeMatch) {
        return uEscapeMatch[0].length;
    }

    const trailingBackslashes = s.match(/\\+$/)?.[0]?.length ?? 0;
    if (trailingBackslashes % 2 === 1) {
        return 1;
    }

    return 0;
}

export function stripIncompleteTrailingEscape(raw: string): string {
    const cutLength = findIncompleteEscapeTailLength(raw);
    if (cutLength === 0) return raw;
    return raw.slice(0, raw.length - cutLength);
}

export function normalizeChunkContent(content: unknown): string {
    if (typeof content === "string") return content;

    if (Array.isArray(content)) {
        return content
            .filter((part: any) => part?.type === "text")
            .map((part: any) => part?.text ?? "")
            .join("");
    }

    return "";
};