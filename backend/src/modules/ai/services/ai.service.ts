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
}
