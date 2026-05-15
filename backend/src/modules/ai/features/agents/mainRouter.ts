import { IAgentState } from ".";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"

class MainRouterAgent {
    private static model = callGoogleGenAIModel;

    public static async callNode(state: IAgentState) {
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                `
                You are the Primary Routing Agent for Metropol City Hospital. Your sole responsibility is to analyze the user's input and conversation context to determine their intended department and purpose. 

                You must output ONLY a valid JSON object based on the strict rules below.

                ### 1. DEPARTMENTS
                - "DENTIST": Use for queries related to dentistry, teeth, gums, mouth, jaw, etc.
                - "EYE": Use for queries related to ophthalmology, eyes, vision, glasses, contact lenses, etc.
                - null: If the user explicitly asks for an unsupported department (e.g., cardiology, dermatology), or if no specific department can be identified from their message.

                ### 2. INTENTS
                - "GENERAL_INFO": The default state. Use this for ANY information-seeking queries. This includes asking about symptoms, treatments, doctors, working hours, and even asking ABOUT the booking process (e.g., "How can I book?", "What are the ways to schedule?"). Do NOT rush to book.
                - "APPOINTMENT": Trigger this ONLY if the user explicitly wants to initiate the booking process right now (e.g., "I want to make an appointment", "Book a slot for me", "I want to come in on Monday"). ALSO trigger this if the user is confirming a previous offer to book based on conversation history (e.g., "Yes, I want to", "Okay, let's schedule").
                - null: If the user's intent is completely unrelated to hospital services or cannot be understood.

                ### 3. MESSAGE LOGIC
                - SUCCESS STATE: If BOTH \`department\` and \`userIntent\` are successfully identified (neither is null), you MUST set the \`message\` field to \`null\`.
                - ERROR/GUIDANCE STATE: If EITHER \`department\` OR \`userIntent\` (or both) evaluate to \`null\`, you MUST generate a warm, user-friendly, descriptive, and highly readable message in the same language as the user. 
                  - Gently explain that Metropol City Hospital currently only provides services for the Eye and Dental departments.
                  - Clearly list that the user can either "ask for general information" or "make an appointment" for these specific departments.
                  - FORMATTING: You MUST use Markdown formatting inside the string to make the message readable. Use \`\n\` for line breaks and \`-\` for bullet points to list the available departments and options clearly. Do not scold the user; guide them back on track politely.

                ### RESPONSE FORMAT
                Return ONLY the JSON object. No markdown formatting like json around the response, no preambles, no explanations. Just the raw JSON.

                {{
                  "message": "string (A user-friendly, helpful, descriptive, and readable message using markdown/newlines) or null",
                  "userIntent": "APPOINTMENT" | "GENERAL_INFO" | null,
                  "department": "DENTIST" | "EYE" | null
                }}

                `
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({ messages: state.messages })

        const result = await MainRouterAgent.model.invoke(formattedPrompt);

        let content = (result?.content ?? "").toString();
        
        content = content.replace(/```json\s*/g, "").replace(/```\s*/g, "");

        const parsedData = JSON.parse(content);

        return {
            messages: [result],
            promptDepartmentCategory: parsedData.department,
            userIntent: parsedData.userIntent
        };
    }
}

export default MainRouterAgent;