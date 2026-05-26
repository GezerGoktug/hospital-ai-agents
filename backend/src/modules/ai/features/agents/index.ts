import { Annotation, AnnotationRoot, BinaryOperatorAggregate, END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import {
    type BaseMessage,
    AIMessage,
    HumanMessage,
} from "@langchain/core/messages";
import MainRouterAgent from "./mainRouter";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import { parseAgentJSONContent } from "../../utils";
import AgentRouter from "./agentRouter";
import AppointmentAgent from "./appointmentAgent";
import AppointmentSaveDb from "./appointmentSaveDb";
import SyncGoogleCalendar from "./syncGoogleCalendar";
import {
    appointmentDatesForDoctorTool,
    checkAvailabilityAppointmentTool,
    availableDoctorsByDepartmentTool,
    departmentBriefLookupTool
} from "../tools";
import DepartmentBriefLookupAgent from "./departmentBriefLookup";

type DepartmentType = "EYE" | "DENTIST";
type IntentType = "APPOINTMENT" | "GENERAL_INFO";

export interface IAgentState {
    messages: BaseMessage[],
    promptDepartmentCategory?: DepartmentType,
    userIntent?: IntentType,
    appointmentInfos?: {
        isAppointmentProgress: boolean,
        isAppointmentProgressFinished: boolean,
        appointmentDepartment: DepartmentType,
        wantToField: string | null,
        isResetAppointmentState: boolean,
        appointmentData: {
            fullname: {
                firstName: string,
                lastName: string
            },
            email: string,
            phoneNumber: string,
            appointmentDate: string,
            appointmentDoctor: string
        }
    }
}

class Workflow {
    private workflow: any = null;

    private GraphState: AnnotationRoot<{
        messages: BinaryOperatorAggregate<BaseMessage[], BaseMessage[]>;
        userIntent: BinaryOperatorAggregate<IntentType, IntentType>;
        promptDepartmentCategory: BinaryOperatorAggregate<DepartmentType, DepartmentType>;
        appointmentInfos: BinaryOperatorAggregate<IAgentState["appointmentInfos"] | null, IAgentState["appointmentInfos"] | null>;
    }>;
    private readonly MAX_HISTORY = 15;

    constructor() {
        this.GraphState = Annotation.Root({
            messages: Annotation<BaseMessage[]>({
                reducer: (left: BaseMessage[], right: BaseMessage | BaseMessage[]) => {
                    const rightArr = Array.isArray(right) ? right : [right];
                    if (rightArr.length === 0) {
                        return left;
                    }

                    const merged = [...left, ...rightArr];

                    if (merged.length <= this.MAX_HISTORY) return merged;

                    const result: BaseMessage[] = [];
                    let i = merged.length - 1;

                    while (i >= 0 && result.length < this.MAX_HISTORY) {
                        const msg = merged[i];

                        if (msg._getType() === "tool") {
                            const group: BaseMessage[] = [];

                            while (i >= 0 && merged[i]._getType() === "tool") {
                                group.unshift(merged[i]);
                                i--;
                            }

                            if (i >= 0 && merged[i]._getType() === "ai") {
                                group.unshift(merged[i]);
                                i--;
                            }

                            if (i >= 0 && merged[i]._getType() === "human") {
                                group.unshift(merged[i]);
                                i--;
                            }

                            result.unshift(...group);

                        } else {
                            if (msg._getType() === "ai") {
                                const group: BaseMessage[] = [msg];
                                i--;
                                if (i >= 0 && merged[i]._getType() === "human") {
                                    group.unshift(merged[i]);
                                    i--;
                                }
                                result.unshift(...group);
                            } else {
                                result.unshift(msg);
                                i--;
                            }
                        }
                    }

                    if (result.length > 0 && result[0]._getType() !== "human") {
                        result.unshift(new HumanMessage("..."));
                    }

                    return result;
                },
                default: () => []
            }),
            appointmentInfos: Annotation<IAgentState["appointmentInfos"] | null>({
                reducer: (_left: IAgentState["appointmentInfos"] | null, right: IAgentState["appointmentInfos"] | null) => {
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
            promptDepartmentCategory: Annotation<DepartmentType>({
                reducer: (_left: DepartmentType, right: DepartmentType) => {
                    return right;
                },
            })
        })
    }

    private redirectToAppointmentAgentIsHaveProgress(state: typeof this.GraphState.State) {

        if (state.appointmentInfos?.isAppointmentProgress) {
            if (state.appointmentInfos.appointmentDepartment) {
                return "appointmentAgent"
            }
        }
        return "mainRouter";
    }

    private shouldContinue(state: typeof this.GraphState.State) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? "departmentBriefLookupTools" : END;
        return decision;
    }

    private appointmentSaveDbShouldContinue(state: typeof this.GraphState.State) {
        const decision = state.appointmentInfos?.isAppointmentProgressFinished ? "appointmentSaveDb" : END;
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
            appointmentDatesForDoctorTool,
            availableDoctorsByDepartmentTool,
            checkAvailabilityAppointmentTool,
        ]);
        const graphBuilder = new StateGraph(this.GraphState);
        this.workflow = graphBuilder
            .addNode("mainRouter", MainRouterAgent.callNode)
            .addNode("agentRouter", AgentRouter.callNode)
            .addNode("departmentBriefLookupAgent", DepartmentBriefLookupAgent.callNode)
            .addNode("departmentBriefLookupTools", departmentBriefLookupToolNode)
            .addNode("appointmentAgent", AppointmentAgent.callNode)
            .addNode("appointmentTools", appointmentToolNode)
            .addNode("appointmentSaveDb", AppointmentSaveDb.callNode)
            .addNode("syncGoogleCalendar", SyncGoogleCalendar.callNode)
            .addEdge("departmentBriefLookupTools", "departmentBriefLookupAgent")
            .addEdge("appointmentTools", "appointmentAgent")
            .addEdge("appointmentSaveDb", "syncGoogleCalendar")
            .addEdge("syncGoogleCalendar", END)
            .addEdge("mainRouter", "agentRouter")
            .addConditionalEdges("departmentBriefLookupAgent", this.shouldContinue.bind(this))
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

class HospitalSupporterAgent {

    private static workflow: any = null;
    private static GraphState: AnnotationRoot<{
        messages: BinaryOperatorAggregate<BaseMessage[], BaseMessage[]>;
        userIntent: BinaryOperatorAggregate<IntentType, IntentType>;
        promptDepartmentCategory: BinaryOperatorAggregate<DepartmentType, DepartmentType>;
        appointmentInfos: BinaryOperatorAggregate<IAgentState["appointmentInfos"] | null, IAgentState["appointmentInfos"] | null>;
    }>;;
    private static memorySaver = new MemorySaver();

    private static initializeWorkflow() {
        const workflow = new Workflow();
        this.workflow = workflow.getWorkflow();
        this.GraphState = workflow.getStateGraph();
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
            return {
                message: "Our system is experiencing temporary congestion; please try again shortly.",
                threadId
            };
        }

        const lastMessage = result.messages[result.messages.length - 1];

        console.log("last message =>", lastMessage);

        const parsedData = parseAgentJSONContent(lastMessage);

        if ((typeof parsedData === "string" && parsedData.trim().length === 0) || (typeof parsedData === "object" && !parsedData.message)) {
            return {
                message: "I am currently processing your request or an error occurred. Could you please repeat that?",
                threadId
            };
        }


        return {
            message: parsedData.message,
            appointmentInfos: result.appointmentInfos,
            threadId
        }
    }



}

export default HospitalSupporterAgent;
