import { type BaseMessage, HumanMessage } from "@langchain/core/messages";
import { DepartmentType } from "../types";

export const getShortestHumanMessage = (messages: BaseMessage[]) => {
    return [...messages].reverse().find(msg => msg instanceof HumanMessage);
}

export const getDepartmentByInputDepartmentName = (department: DepartmentType | undefined) => {
    switch (department) {
        case "EYE":
            return "Eye";
        case "DENTIST":
            return "Dentist";
    }
}

export const getDepartmentEmail = (department: DepartmentType | undefined) => {
    switch (department) {
        case "EYE":
            return process.env.EYE_DEPARTMENT_EMAIL;
        case "DENTIST":
            return process.env.DENTIST_DEPARTMENT_EMAIL;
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

        console.log(rawText);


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

            // 1. Peş peşe gelen tüm tool mesajlarını topla
            while (i >= 0 && messages[i]._getType() === "tool") {
                group.unshift(messages[i]);
                i--;
            }

            // 2. Bu tool'ları tetikleyen AI mesajını (function call) al
            if (i >= 0 && messages[i]._getType() === "ai") {
                group.unshift(messages[i]);
                i--;
            }

            // 3. Bu süreci başlatan Human mesajını al
            if (i >= 0 && messages[i]._getType() === "human") {
                group.unshift(messages[i]);
                i--;
            }

            result.unshift(...group);

        } else if (msg._getType() === "ai") {
            const group: BaseMessage[] = [msg];
            i--;
            
            // AI mesajını, ona sebep olan Human mesajı ile eşleştir
            if (i >= 0 && messages[i]._getType() === "human") {
                group.unshift(messages[i]);
                i--;
            }
            result.unshift(...group);
            
        } else {
            // Sadece standart bir human veya system mesajı
            result.unshift(msg);
            i--;
        }
    }

    // Çoğu LLM (özellikle Anthropic), kesilmiş bir geçmişin ortadan 
    // AI veya Tool mesajı ile başlamasını sevmez. Başına dummy user ekliyoruz.
    if (result.length > 0 && result[0]._getType() !== "human" && result[0]._getType() !== "system") {
        result.unshift(new HumanMessage("..."));
    }

    return result;
}