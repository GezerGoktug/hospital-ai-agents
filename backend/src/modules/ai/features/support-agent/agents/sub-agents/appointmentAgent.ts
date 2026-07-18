import { IGraphState } from "..";
import callGoogleGenAIModel from "../../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { filterMessagesForLLM, getDepartmentByInputDepartmentName, getShortestHumanMessage, makeContentString, parseAgentJSONContent } from "../../../../utils";
import { AGENT_PROMPTS } from "../../prompts";
import { BaseMessage, AIMessage } from "@langchain/core/messages";
import { availableDoctorsByDepartmentTool, checkAvailabilityAppointmentTool } from "../../tools";

/*
const sanitizeMessages = (messages: BaseMessage[]): BaseMessage[] => {
    const editedMessages: BaseMessage[] = [];
    for (const msg of messages) {
        if (msg._getType() === "human" || msg._getType() === "tool") {
            editedMessages.push(msg);
            continue;
        }
        if (msg._getType() === "ai") {
            const aiMsg = msg as AIMessage;
            if (aiMsg.tool_calls && aiMsg.tool_calls.length > 0) {
                editedMessages.push(aiMsg);
                continue;
            }
            try {
                const parsed = parseAgentJSONContent(aiMsg);
                if (parsed && parsed.message) {
                    editedMessages.push(new AIMessage({ content: parsed.message }));
                }
            } catch (error) {
                if (typeof aiMsg.content === "string" && aiMsg.content.trim() !== "") {
                    editedMessages.push(aiMsg);
                }
            }
        }
    }
    return editedMessages;
};


const sanitizeAppointmentInfos = (appointmentInfos: IGraphState["appointmentInfos"]) => {

    const editedAppointmentInfos = { ...appointmentInfos };

    delete editedAppointmentInfos?.availableDoctorOptions

    return editedAppointmentInfos;
}
*/

class AppointmentAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: IGraphState) {

        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.APPOINTMENT_AGENT_PROMPT
            ],
            new MessagesPlaceholder("messages"),

        ])

        const formattedMessages = await prompt.formatMessages({
            messages: filterMessagesForLLM(state.messages),
            current_date: new Date().toISOString(),
            current_appointment_state: JSON.stringify(state.appointmentInfos),
            department: state.appointmentInfos?.appointmentDepartment || state.department,
            department_text: getDepartmentByInputDepartmentName(state.appointmentInfos?.appointmentDepartment || state.department),
            user_response: getShortestHumanMessage(state.messages)?.content
        })

        console.log("appointment agent formatted messages => ", formattedMessages);


        const modelWithTools = AppointmentAgent.model.bindTools([
            availableDoctorsByDepartmentTool,
            checkAvailabilityAppointmentTool
        ])

        const result = await modelWithTools.invoke(formattedMessages);

        if ((result as any).tool_calls && (result as any).tool_calls.length > 0) {
            return {
                messages: [result]
            };
        }

        const editedAiMessage = makeContentString(result);
        const parsedContent = parseAgentJSONContent(result);


        console.log("appointment agent result =>", result);
        console.log("edited ai message =>", editedAiMessage);
        console.log("parsed agent content =>", parsedContent);


        if (!parsedContent) {
            return {
                messages: [editedAiMessage]
            };
        }

        if (parsedContent.isQuitProgress) {
            return {
                messages: [editedAiMessage],
                appointmentInfos: {
                    ...state.appointmentInfos,
                    isResetAppointmentState: true,
                }
            }
        }

        return {
            messages: [editedAiMessage],
            appointmentInfos: {
                isAppointmentProgress: parsedContent.isAppointmentProgress,
                appointmentDepartment: parsedContent.appointmentDepartment || state.appointmentInfos?.appointmentDepartment || state.department,
                wantToField: parsedContent.wantToField,
                isAppointmentProgressFinished: parsedContent.isAppointmentProgressFinished,
                isSaveDbError: parsedContent.isSaveDbError,
                attempt: parsedContent.attempt,
                availableDoctorOptions: parsedContent.availableDoctorOptions,
                appointmentDatesOfSelectedDoctor: parsedContent.appointmentDatesOfSelectedDoctor,
                appointmentData: parsedContent.appointmentData
            },
            department: parsedContent.appointmentDepartment || state.appointmentInfos?.appointmentDepartment || state.department
        };

    }
}

export default AppointmentAgent;