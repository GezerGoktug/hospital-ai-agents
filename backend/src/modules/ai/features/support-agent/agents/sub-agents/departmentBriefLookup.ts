import { IGraphState } from "../workflow";
import callGoogleGenAIModel from "../../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { AGENT_PROMPTS } from "../../prompts";
import { departmentBriefLookupTool } from "../../tools";
import { filterMessagesForLLM, getDepartmentByInputDepartmentName } from "../../../../utils";
import { RunnableConfig } from "@langchain/core/runnables";

class DepartmentBriefLookupAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: IGraphState, config: RunnableConfig) {
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.DEPARTMENT_BRIEF_LOOKUP_AGENT
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({
            messages: filterMessagesForLLM(state.messages),
            department: state.department,
            department_text: getDepartmentByInputDepartmentName(state.department),
        })

        const modelWithTools = DepartmentBriefLookupAgent.model.bindTools([departmentBriefLookupTool])

        const result = await modelWithTools.invoke(formattedPrompt, config);

        return {
            messages: result.content.toString().length === 0 ? [] : [result],
        };

    }
}

export default DepartmentBriefLookupAgent;