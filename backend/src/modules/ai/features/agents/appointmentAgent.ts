import { IAgentState } from ".";
import callGoogleGenAIModel from "../models/llms";
import { ChatPromptTemplate, MessagesPlaceholder } from "@langchain/core/prompts"
import { getShortestHumanMessage, makeContentString, parseAgentJSONContent } from "../../utils";
import { AGENT_PROMPTS } from "../prompts";
import availableDoctorsTool from "../tools/availableDoctors";
import checkAvailabilityAppointmentTool from "../tools/checkAvailabilityAppointment";
import fullAppointmentDatesByDoctorTool from "../tools/avaliableDate";

class AppointmentAgent {
    private static model = callGoogleGenAIModel;
    public static async callNode(state: IAgentState) {

        console.log("appointment agent => ");
        
        const prompt = ChatPromptTemplate.fromMessages([
            [
                "system",
                AGENT_PROMPTS.APPOINTMENT_AGENT_PROMPT
            ],
            new MessagesPlaceholder("messages")
        ])

        const formattedMessages = await prompt.formatMessages({
            messages: state.messages,
            current_date: new Date().toISOString(),
            current_appointment_state: JSON.stringify(state.appointmentInfos),
            department: state.appointmentInfos?.appointmentDepartment || state.promptDepartmentCategory,
            user_response: getShortestHumanMessage(state.messages)?.content
        })

        const modelWithTools = AppointmentAgent.model.bindTools([availableDoctorsTool, checkAvailabilityAppointmentTool, fullAppointmentDatesByDoctorTool])

        const result = await modelWithTools.invoke(formattedMessages);

        if ((result as any).tool_calls && (result as any).tool_calls.length > 0) {
            return {
                messages: [result]
            };
        }

        const safeAiMessage = makeContentString(result);
        const parsedContent = parseAgentJSONContent(result)

        if (!parsedContent) {
            console.warn("Agent geçerli bir JSON dönmedi, state korunuyor.");
            return {
                messages: [safeAiMessage]
            };
        }

        console.log("IS QUIT PROGRESS", parsedContent.isQuitProgress);

        if (parsedContent.isQuitProgress) {
            return {
                messages: [safeAiMessage],
                appointmentInfos: {
                    isAppointmentProgress: parsedContent.isAppointmentProgress,
                    appointmentDepartment: state.promptDepartmentCategory,
                    isResetAppointmentState: true,
                    wantToField: parsedContent.wantToField,
                    isAppointmentProgressFinished: parsedContent.isAppointmentProgressFinished,
                    isSaveDbError: parsedContent.isSaveDbError,
                    attempt: parsedContent.attempt,
                    availableDoctorOptions: parsedContent.availableDoctorOptions,
                    fullAppointmentDates: parsedContent.fullAppointmentDates,
                    appointmentData: parsedContent.appointmentData
                }
            }
        }

        return {
            messages: [safeAiMessage],
            appointmentInfos: {
                isAppointmentProgress: parsedContent.isAppointmentProgress,
                appointmentDepartment: state.promptDepartmentCategory,
                wantToField: parsedContent.wantToField,
                isAppointmentProgressFinished: parsedContent.isAppointmentProgressFinished,
                isSaveDbError: parsedContent.isSaveDbError,
                attempt: parsedContent.attempt,
                availableDoctorOptions: parsedContent.availableDoctorOptions,
                fullAppointmentDates: parsedContent.fullAppointmentDates,
                appointmentData: parsedContent.appointmentData
            }
        };

    }
}

export default AppointmentAgent;