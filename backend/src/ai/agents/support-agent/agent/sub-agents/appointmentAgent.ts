import { GraphStateType } from "../workflow";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { filterMessagesForLLM, getDepartmentByInputDepartmentName, getShortestHumanMessage, makeContentString, parseAgentJSONContent } from "../../../../shared/utils";
import { AGENT_PROMPTS } from "../prompts";
import { availableDoctorsByDepartmentTool, checkAvailabilityAppointmentTool } from "../tools";
import { RunnableConfig } from "@langchain/core/runnables";

class AppointmentAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: GraphStateType, config: RunnableConfig) {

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

        const result = await modelWithTools.invoke(formattedMessages, config);

        if ((result as any).tool_calls && (result as any).tool_calls.length > 0) {
            return {
                messages: [result]
            };
        }

        const editedAiMessage = makeContentString(result);
        const parsedContent = parseAgentJSONContent(result);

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