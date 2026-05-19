import { Annotation, AnnotationRoot, BinaryOperatorAggregate, END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import {
    type BaseMessage,
    AIMessage,
    HumanMessage,
} from "@langchain/core/messages";
import MainRouterAgent from "./mainRouter";
import DentistDepartmentRouterAgent from "./dentistDepartmentRouter";
import EyeDepartmentRouterAgent from "./eyeDepartmentRouter";
import DentistDepartmentPdfAgent from "./dentistDepartmentPdfAgent";
import { dentistBriefLookupTool } from "../tools/dentistBriefLookupTool";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import DentistAppointmentAgent from "./dentistAppointmentAgent";
import dentistAvailableDateTool from "../tools/dentistAvaliableDate";
import dentistAvailableDoctorsTool from "../tools/dentistAvailableDoctors";
import dentistCheckAvailabilityAppointmentTool from "../tools/dentistCheckAvailabilityAppointment";
import { parseAgentJSONContent } from "../../utils";
import DentistAppointmentSaveDb from "./dentistAppointmentSaveDb";
import DentistSyncGoogleCalendar from "./dentistSyncGoogleCalendar";

type DepartmentType = "EYE" | "DENTIST";
type IntentType = "APPOINTMENT" | "GENERAL_INFO";

export interface IAgentState {
    messages: BaseMessage[],
    promptDepartmentCategory?: DepartmentType,
    userIntent?: IntentType,
    appointmentInfos?: {
        isAppointmentProgress: boolean,
        isAppointmentProgressFinished: boolean
        appointmentDepartment: DepartmentType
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

const getDepartmentAppointmentAgentName = (category: "EYE" | "DENTIST") => {
    switch (category) {
        case "EYE":
            return "eyeAppointmentAgent";
        case "DENTIST":
            return "dentistAppointmentAgent";
        default:
            return END;
    }
}

class Workflow {
    private workflow: any = null;

    private GraphState: AnnotationRoot<{
        messages: BinaryOperatorAggregate<BaseMessage[], BaseMessage[]>;
        userIntent: BinaryOperatorAggregate<IntentType, IntentType>;
        promptDepartmentCategory: BinaryOperatorAggregate<DepartmentType, DepartmentType>;
        appointmentInfos: BinaryOperatorAggregate<IAgentState["appointmentInfos"], IAgentState["appointmentInfos"]>;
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
            appointmentInfos: Annotation<IAgentState["appointmentInfos"]>({
                reducer: (_left: IAgentState["appointmentInfos"], right: IAgentState["appointmentInfos"]) => {
                    return right;
                },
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

    private handleDepartmentRouting(state: IAgentState) {
        if (state.promptDepartmentCategory && state.userIntent) {
            switch (state.promptDepartmentCategory) {
                case "EYE":
                    return "eyeAppointmentAgent";
                case "DENTIST":
                    return "dentistAppointmentAgent";
                default:
                    return END;
            }
        }

        return END;
    }

    private routeFromStart(state: typeof this.GraphState.State) {
        if (state.appointmentInfos?.isAppointmentProgress) {
            if (state.appointmentInfos.appointmentDepartment) {
                return getDepartmentAppointmentAgentName(state.appointmentInfos.appointmentDepartment)
            }
        }
        return "mainRouter";
    }

    private shouldContinue(state: typeof this.GraphState.State) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? "dentistPdfTools" : END;
        return decision;
    }

    private appointmentSaveDbShouldContinue(state: typeof this.GraphState.State) {
        const decision = state.appointmentInfos?.isAppointmentProgressFinished ? "dentistAppointmentSaveDb" : END;
        return decision;
    }

    private appointmentToolShouldContinue(state: typeof this.GraphState.State) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? "dentistAppointmentTools" : this.appointmentSaveDbShouldContinue(state);
        return decision;
    }

    private initializeWorkflow() {
        const dentistBriefLookupToolNode = new ToolNode<typeof this.GraphState.State>([dentistBriefLookupTool]);
        const dentistAppointmentToolNode = new ToolNode<typeof this.GraphState.State>([
            dentistAvailableDateTool,
            dentistAvailableDoctorsTool,
            dentistCheckAvailabilityAppointmentTool
        ]);
        const graphBuilder = new StateGraph(this.GraphState);
        this.workflow = graphBuilder
            .addNode("mainRouter", MainRouterAgent.callNode)
            .addNode("dentistDepartmentRouter", DentistDepartmentRouterAgent.callNode)
            .addNode("eyeDepartmentRouter", EyeDepartmentRouterAgent.callNode)
            .addNode("dentistPdfAgent", DentistDepartmentPdfAgent.callNode)
            .addNode("dentistPdfTools", dentistBriefLookupToolNode)
            .addNode("dentistAppointmentAgent", DentistAppointmentAgent.callNode)
            .addNode("dentistAppointmentTools", dentistAppointmentToolNode)
            .addNode("dentistAppointmentSaveDb", DentistAppointmentSaveDb.callNode)
            .addNode("dentistSyncGoogleCalendar", DentistSyncGoogleCalendar.callNode)
            .addConditionalEdges("dentistPdfAgent", this.shouldContinue.bind(this))
            .addConditionalEdges("dentistAppointmentAgent", this.appointmentToolShouldContinue.bind(this))
            .addEdge("dentistPdfTools", "dentistPdfAgent")
            .addEdge("dentistAppointmentTools", "dentistAppointmentAgent")
            .addEdge("dentistAppointmentSaveDb", "dentistSyncGoogleCalendar")
            .addEdge("dentistSyncGoogleCalendar", END)
            .addConditionalEdges(START, this.routeFromStart.bind(this))
            .addConditionalEdges("mainRouter", this.handleDepartmentRouting.bind(this))
            .addEdge("eyeDepartmentRouter", END)
            .addEdge("dentistDepartmentRouter", END);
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
        appointmentInfos: BinaryOperatorAggregate<IAgentState["appointmentInfos"], IAgentState["appointmentInfos"]>;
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

        const result = await app.invoke(invokeInput, {
            configurable: { thread_id: threadId },
            recursionLimit: 90
        });

        const lastMessage = result.messages[result.messages.length - 1];


        const parsedData = parseAgentJSONContent(lastMessage);

        if (!parsedData) {
            return {
                message: "I am currently processing your request or an error occurred. Could you please repeat that?",
                threadId
            };
        }

        return {
            message: parsedData.message,
            appointmentInfos: {
                isAppointmentProgress: parsedData.isAppointmentProgress,
                appointmentDepartment: "DENTIST",
                wantToField: parsedData.wantToField,
                availableDoctorOptions: parsedData.availableDoctorOptions,
                fullAppointmentDates: parsedData.fullAppointmentDates,
                appointmentData: parsedData.appointmentData
            },
            threadId
        }
    }



}

export default HospitalSupporterAgent;
