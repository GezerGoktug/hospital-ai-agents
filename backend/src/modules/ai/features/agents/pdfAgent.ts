import { IAgentState } from ".";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import briefLookupTool from "../tools/briefLookupTool";
import { AGENT_PROMPTS } from "../prompts";

class PdfAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: IAgentState) {
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.PDF_AGENT
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({ messages: state.messages, department: state.promptDepartmentCategory })

        const modelWithTools = PdfAgent.model.bindTools([briefLookupTool])

        const result = await modelWithTools.invoke(formattedPrompt);


        console.log("pdf agent result => ", result.content);


        return {
            messages: result.content.toString().length === 0 ? [] : [result],
        };

    }
}

export default PdfAgent;