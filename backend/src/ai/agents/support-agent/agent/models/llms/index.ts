import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const callGoogleGenAIModel = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    apiKey: process.env.GOOGLE_API_KEY,
    maxRetries: 3,
});

export default callGoogleGenAIModel;