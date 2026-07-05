import HospitalSupportAgent from "../features/support-agent/agents";


export class AiService {
    public static async sendMessageChatbot(query: string, threadId: string | null) {
        if (!threadId) {
            threadId = (Math.floor(Math.random() * 20) + 1).toString();
        }

        return await HospitalSupportAgent.callAgent(query, threadId);
    }
    public static async getMessageHistory(threadId: string) {
        return await HospitalSupportAgent.getMessageHistory(threadId);
    }
}
