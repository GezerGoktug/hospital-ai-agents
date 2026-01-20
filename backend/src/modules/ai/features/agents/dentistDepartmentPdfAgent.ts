import { IAgentState } from ".";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { dentistBriefLookupTool } from "../tools/dentistBriefLookupTool";

class DentistDepartmentPdfAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: IAgentState) {
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                `
                You are an assistant in the dental department of Metropol City Hospital. 
                You have a PDF tool called dentist_brief_lookup. I want you to use this tool to provide the most appropriate and good answer to the user's question. 
                If nothing is found in the PDF, explain the issue to the patient in an appropriate way. 
                The answer format should be as follows:

                ### RESPONSE FORMAT
                {{
                    "message":"A user-friendly explanatory message."
                }}

                `
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedPrompt = await prompt.formatMessages({ messages: state.messages })

        const modelWithTools = DentistDepartmentPdfAgent.model.bindTools([dentistBriefLookupTool])

        const result = await modelWithTools.invoke(formattedPrompt);

        return {
            messages: [result],
        };

    }
}

export default DentistDepartmentPdfAgent;