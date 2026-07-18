import { Annotation, AnnotationRoot, BinaryOperatorAggregate, END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import {
    type BaseMessage,
    AIMessage,
    HumanMessage,
} from "@langchain/core/messages";
import ClassifierAgent from "./sub-agents/classifierAgent";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { parseAgentJSONContent } from "../../../utils";
import AppointmentAgent from "./sub-agents/appointmentAgent";
import AppointmentSaveDb from "./nodes/appointmentSaveDb";
import SyncGoogleCalendar from "./nodes/syncGoogleCalendar";
import {
    checkAvailabilityAppointmentTool,
    availableDoctorsByDepartmentTool,
    departmentBriefLookupTool
} from "../tools";
import DepartmentBriefLookupAgent from "./sub-agents/departmentBriefLookup";
import { DepartmentType, IntentType } from "../../../types";

export interface IGraphState {
    messages: BaseMessage[],
    department?: DepartmentType,
    userIntent?: IntentType,
    appointmentInfos?: {
        isAppointmentProgress: boolean,
        isAppointmentProgressFinished: boolean,
        appointmentDepartment: DepartmentType,
        wantToField: string | null,
        isResetAppointmentState: boolean,
        isSaveDbError: boolean,
        attempt: number,
        validationErrors: Record<string, string | string[]>,
        availableDoctorOptions: {
            _id: string,
            firstName: string,
            lastName: string,
            jobTitle: string,
            image: string,
            sessionDuration: number,
        }[],
        appointmentData: {
            fullname: {
                firstName: string,
                lastName: string
            },
            email: string,
            phoneNumber: string,
            appointmentDate: string,
            sessionDuration: number,
            appointmentDoctor: string
        }
    }
}

class Workflow {
    private workflow: any = null;

    private GraphState: AnnotationRoot<{
        messages: BinaryOperatorAggregate<BaseMessage[], BaseMessage[]>;
        userIntent: BinaryOperatorAggregate<IntentType, IntentType>;
        department: BinaryOperatorAggregate<DepartmentType, DepartmentType>;
        appointmentInfos: BinaryOperatorAggregate<IGraphState["appointmentInfos"] | null, IGraphState["appointmentInfos"] | null>;
    }>;

    constructor() {
        this.GraphState = Annotation.Root({
            messages: Annotation<BaseMessage[]>({
                reducer: (left: BaseMessage[], right: BaseMessage | BaseMessage[]) => {
                    const rightArr = Array.isArray(right) ? right : [right];

                    if (rightArr.length === 0) {
                        return left;
                    }

                    const editedRightArr = rightArr.map(msg => {
                        if (msg.type === "tool" || msg.type === "system") {
                            return msg;
                        }
                        if (msg.additional_kwargs && msg.additional_kwargs.createdAt) {
                            return msg;
                        }

                        msg.additional_kwargs = {
                            ...msg.additional_kwargs,
                            createdAt: new Date().toISOString()
                        };

                        return msg;
                    });


                    return left.concat(editedRightArr)
                },
                default: () => []
            }),
            appointmentInfos: Annotation<IGraphState["appointmentInfos"] | null>({
                reducer: (_left: IGraphState["appointmentInfos"] | null, right: IGraphState["appointmentInfos"] | null) => {
                    if (right?.isResetAppointmentState) {
                        return null;
                    }
                    return right;
                },
                default: () => null
            }),
            userIntent: Annotation<IntentType>({
                reducer: (_left: IntentType, right: IntentType) => {
                    return right;
                },
            }),
            department: Annotation<DepartmentType>({
                reducer: (_left: DepartmentType, right: DepartmentType) => {
                    return right;
                },
            })
        })
    }

    private agentRouter(state: typeof this.GraphState.State) {
        if (state.department) {
            if (state.userIntent === "GENERAL_INFO")
                return "departmentBriefLookupAgent";
            else if (state.userIntent === "APPOINTMENT")
                return "appointmentAgent";
            else
                return END;
        }
        return END;
    }


    private redirectToAppointmentAgentIsHaveProgress(state: typeof this.GraphState.State) {

        if (state.appointmentInfos?.isAppointmentProgress) {
            if (state.appointmentInfos.appointmentDepartment) {
                return "appointmentAgent"
            }
        }
        return "classifierAgent";
    }

    private departmentBriefLookupToolShouldContinue(state: typeof this.GraphState.State) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? "departmentBriefLookupTools" : END;
        return decision;
    }

    private appointmentSaveDbShouldContinue(state: typeof this.GraphState.State) {
        const decision = state.appointmentInfos?.isAppointmentProgressFinished ? "appointmentSaveDb" : END;
        return decision;
    }

    private isAppointmentSaveDbError(state: typeof this.GraphState.State) {
        const decision = state.appointmentInfos?.isSaveDbError ? "appointmentAgent" : "syncGoogleCalendar";
        return decision;
    }

    private appointmentToolShouldContinue(state: typeof this.GraphState.State) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? "appointmentTools" : this.appointmentSaveDbShouldContinue(state);
        return decision;
    }

    private initializeWorkflow() {
        const departmentBriefLookupToolNode = new ToolNode<typeof this.GraphState.State>([departmentBriefLookupTool]);
        const appointmentToolNode = new ToolNode<typeof this.GraphState.State>([
            availableDoctorsByDepartmentTool,
            checkAvailabilityAppointmentTool,
        ]);
        const graphBuilder = new StateGraph(this.GraphState);
        this.workflow = graphBuilder
            .addNode("classifierAgent", ClassifierAgent.callNode)
            .addNode("departmentBriefLookupAgent", DepartmentBriefLookupAgent.callNode)
            .addNode("departmentBriefLookupTools", departmentBriefLookupToolNode)
            .addNode("appointmentAgent", AppointmentAgent.callNode)
            .addNode("appointmentTools", appointmentToolNode)
            .addNode("appointmentSaveDb", AppointmentSaveDb.callNode)
            .addNode("syncGoogleCalendar", SyncGoogleCalendar.callNode)
            .addEdge("departmentBriefLookupTools", "departmentBriefLookupAgent")
            .addEdge("appointmentTools", "appointmentAgent")
            .addEdge("syncGoogleCalendar", END)
            .addConditionalEdges("classifierAgent", this.agentRouter.bind(this))
            .addConditionalEdges("departmentBriefLookupAgent", this.departmentBriefLookupToolShouldContinue.bind(this))
            .addConditionalEdges("appointmentSaveDb", this.isAppointmentSaveDbError.bind(this))
            .addConditionalEdges("appointmentAgent", this.appointmentToolShouldContinue.bind(this))
            .addConditionalEdges(START, this.redirectToAppointmentAgentIsHaveProgress.bind(this))
    }

    public getWorkflow() {
        if (!this.workflow) {
            this.initializeWorkflow();
        }
        return this.workflow;
    }

    public getStateGraph() {
        return this.GraphState;
    }
}

class HospitalSupportAgent {

    private static workflow: any = null;
    private static GraphState: AnnotationRoot<{
        messages: BinaryOperatorAggregate<BaseMessage[], BaseMessage[]>;
        userIntent: BinaryOperatorAggregate<IntentType, IntentType>;
        department: BinaryOperatorAggregate<DepartmentType, DepartmentType>;
        appointmentInfos: BinaryOperatorAggregate<IGraphState["appointmentInfos"] | null, IGraphState["appointmentInfos"] | null>;
    }>;;
    private static memorySaver = new MemorySaver();

    private static initializeWorkflow() {
        const workflow = new Workflow();
        this.workflow = workflow.getWorkflow();
        this.GraphState = workflow.getStateGraph();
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

            console.log("history => ", msg);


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
        if (!this.workflow && !this.GraphState) {
            this.initializeWorkflow();
        }

        const app = this.workflow.compile({ checkpointer: this.memorySaver });
        const currentState = await app.getState({ configurable: { thread_id: threadId } });

        return { ...currentState?.values?.appointmentInfos };
    }


    public static async callAgent(query: string, threadId: string) {
        if (!this.workflow && !this.GraphState) {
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
            console.log("System error: ", error);
            throw new Error("Something seems to have gone wrong; please try again shortly.")
        }

        const lastMessage = result.messages[result.messages.length - 1];

        console.log("last message =>", lastMessage);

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
