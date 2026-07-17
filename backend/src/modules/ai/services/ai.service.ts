import { doctorRepository } from "../../doctor";
import HospitalSupportAgent from "../features/support-agent/agents";


export class AiService {
    public static async sendMessageChatbot(query: string, threadId: string | null) {
        if (!threadId) {
            throw new Error("Thread Id cannot be empty");
        }

        return await HospitalSupportAgent.callAgent(query, threadId);
    }
    public static async getMessageHistory(threadId: string) {
        return await HospitalSupportAgent.getMessageHistory(threadId);
    }

    public static async getCurrentState(threadId: string) {

        const currentState = await HospitalSupportAgent.getCurrentState(threadId);

        if (currentState.appointmentData.appointmentDoctor) {
            currentState.appointmentData.appointmentDoctor = await doctorRepository
                .findById(currentState.appointmentData.appointmentDoctor)
                .select("firstName lastName jobTitle image");
        }


        return currentState;
    }
}
