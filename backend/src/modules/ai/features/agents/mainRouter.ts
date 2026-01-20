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
                You are an assistant agency at Metropol City Hospital. I need you to provide a JSON object that indicates which department the user's question belongs to and its purpose.                            
                If the question is not related to a department or does not have a suitable purpose, please provide a descriptive list of appropriate departments and question types the user could ask. 
                Question types: Asking for general information about departments, making appointments
                Departments: Dentistry and Ophthalmology
                If the user wants to make an appointment, then the user's purpose will be appointment, but otherwise it falls under the general questions category. Below is the JSON object you need to return. Do not return anything other than this object. If the department or purpose is not in the list, set that part to null.

                ### RESPONSE FORMAT
                {{
                    "message":"A user-friendly explanatory message."
                    "userIntent": "string — one of ['APPOINTMENT', 'GENERAL_INFO']",
                    "department": "string — one of ['EYE', 'DENTIST']"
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