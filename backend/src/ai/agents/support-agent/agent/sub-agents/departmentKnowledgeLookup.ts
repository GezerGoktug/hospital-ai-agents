import { GraphStateType } from "../workflow";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { AGENT_PROMPTS } from "../prompts";
import { departmentKnowledgeLookupTool } from "../tools";
import { filterMessagesForLLM, getDepartmentByInputDepartmentName } from "../../../../shared/utils";
import { RunnableConfig } from "@langchain/core/runnables";

class DepartmentBriefKnowledgeAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: GraphStateType, config: RunnableConfig) {
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.DEPARTMENT_KNOWLEDGE_LOOKUP_AGENT_PROMPT
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({
            messages: filterMessagesForLLM(state.messages),
            department: state.department,
            department_text: getDepartmentByInputDepartmentName(state.department),
        })

        const modelWithTools = DepartmentBriefKnowledgeAgent.model.bindTools([departmentKnowledgeLookupTool])

        const result = await modelWithTools.invoke(formattedPrompt, config);

        return {
            messages: result.content.toString().length === 0 ? [] : [result],
        };

    }
}

export default DepartmentBriefKnowledgeAgent;