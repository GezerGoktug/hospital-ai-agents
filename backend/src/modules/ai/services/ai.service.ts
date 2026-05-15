import HospitalSupporterAgent from "../features/agents";


export class AiService {
    public static async sendMessageChatbot(query: string, threadId: string | null) {

        if (!threadId) {
            threadId = (Math.floor(Math.random() * 20) + 1).toString();
        }

        return await HospitalSupporterAgent.callAgent(query, threadId);
    }
}
