import { ChatGoogleGenerativeAI } from "@langchain/google-genai";

const callGoogleGenAIModel = new ChatGoogleGenerativeAI({
    model: "gemini-2.5-flash",
    temperature: 0.80,
    apiKey: process.env.GOOGLE_API_KEY,
})

export default callGoogleGenAIModel;