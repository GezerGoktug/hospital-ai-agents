import { IAgentState } from ".";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { AGENT_PROMPTS } from "../prompts";

class MainRouterAgent {
    private static model = callGoogleGenAIModel;

    public static async callNode(state: IAgentState) {
        console.log("main router state => ", state);

        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.MAIN_ROUTER_AGENT_PROMPT
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({ messages: state.messages })

        const result = await MainRouterAgent.model.invoke(formattedPrompt);

        console.log("main router result => ", result.content);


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