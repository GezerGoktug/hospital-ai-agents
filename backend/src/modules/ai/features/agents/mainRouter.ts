import { IAgentState } from ".";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { AGENT_PROMPTS } from "../prompts";
import { makeContentString, parseAgentJSONContent } from "../../utils";

class MainRouterAgent {
    private static model = callGoogleGenAIModel;

    public static async callNode(state: IAgentState) {
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.MAIN_ROUTER_AGENT_PROMPT
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({ messages: state.messages })

        const result = await MainRouterAgent.model.invoke(formattedPrompt);

        const parsedData = parseAgentJSONContent(result);
        const editedAiMessage = makeContentString(result);

        return {
            messages: [editedAiMessage],
            promptDepartmentCategory: parsedData.department,
            userIntent: parsedData.userIntent
        };
    }
}

export default MainRouterAgent;