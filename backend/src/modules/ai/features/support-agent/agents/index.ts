import { MemorySaver } from "@langchain/langgraph";
import {
    HumanMessage,
} from "@langchain/core/messages";
import { parseAgentJSONContent } from "../../../utils";
import Workflow from "./workflow";

class HospitalSupportAgent {

    private static workflow: any = null;
    private static memorySaver = new MemorySaver();

    private static initializeWorkflow() {
        const workflow = new Workflow();
        this.workflow = workflow.getWorkflow();
    }

    public static async getMessageHistory(threadId: string) {
        const checkpoint = await this.memorySaver.get({
            configurable: { thread_id: threadId },
        });

        if (!checkpoint)
            return [];

        const rawMessages = (checkpoint.channel_values?.["messages"] ?? []) as any[];

        const formattedMessages = [];

        for (const msg of rawMessages) {
            const msgType = msg.constructor?.name || "unknown";

            if (msgType === "HumanMessage") {
                formattedMessages.push({
                    type: "human",
                    message: msg.content || "",
                    createdAt: msg.additional_kwargs?.createdAt
                });
            } else if (msgType === "AIMessageChunk" || msgType === "AIMessage") {
                if (msg.tool_calls && msg.tool_calls.length > 0) {
                    continue;
                }

                const parsedData = parseAgentJSONContent(msg);

                formattedMessages.push({
                    type: "ai",
                    createdAt: msg.additional_kwargs?.createdAt,
                    ...parsedData
                });
            }
        }

        return formattedMessages;
    }

    public static async getCurrentState(threadId: string) {
        if (!this.workflow) {
            this.initializeWorkflow();
        }

        const app = this.workflow.compile({ checkpointer: this.memorySaver });
        const currentState = await app.getState({ configurable: { thread_id: threadId } });

        return { ...currentState?.values?.appointmentInfos };
    }


    public static async callAgent(query: string, threadId: string) {
        if (!this.workflow) {
            this.initializeWorkflow();
        }

        const app = this.workflow.compile({ checkpointer: this.memorySaver });

        const invokeInput = { messages: [new HumanMessage(query)] };

        let result;
        try {
            result = await app.invoke(invokeInput, {
                configurable: { thread_id: threadId },
                recursionLimit: 90,
                timeout: 20000
            });
        } catch (error) {
            console.log("Workflow running error: ", error);
            throw new Error("Something seems to have gone wrong; please try again shortly.")
        }

        const lastMessage = result.messages[result.messages.length - 1];

        const parsedData = parseAgentJSONContent(lastMessage);

        if ((typeof parsedData === "string" && parsedData.trim().length === 0) || (typeof parsedData === "object" && !parsedData.message)) {
            throw new Error("Currently processing your request or an error occurred. Could you please repeat that?")
        }

        return {
            type: "ai",
            message: parsedData.message,
            createdAt: lastMessage.additional_kwargs?.createdAt,
            ...result?.appointmentInfos,
            threadId
        }
    }



}

export default HospitalSupportAgent;
