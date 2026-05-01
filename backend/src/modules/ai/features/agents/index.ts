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

type DepartmentType = "EYE" | "DENTIST";
type IntentType = "APPOINTMENT" | "GENERAL_INFO";

export interface IAgentState {
    messages: BaseMessage[],
    promptDepartmentCategory?: DepartmentType,
    userIntent?: IntentType,
    appointmentInfos?: {
        isAppointmentProgress: boolean,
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
    }>;
    private readonly MAX_HISTORY = 15;

    constructor() {
        this.GraphState = Annotation.Root({
            messages: Annotation<BaseMessage[]>({
                reducer: (left:BaseMessage[], right:BaseMessage | BaseMessage[]) => {
                    const rightArr = Array.isArray(right) ? right : [right];
                    if(rightArr.length === 0){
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

                            result.unshift(...group);

                        } else {
                            result.unshift(msg);
                            i--;
                        }
                    }

                    return result;
                },
                default: () => []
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
        console.log(state);

        if (state.promptDepartmentCategory && state.userIntent) {
            switch (state.promptDepartmentCategory) {
                case "EYE":
                    return "eyeDepartmentRouter";
                case "DENTIST":
                    return "dentistDepartmentRouter";
                default:
                    return END;
            }
        }

        return END;
    }

    private shouldContinue(state: typeof this.GraphState.State) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? "dentistPdfTools" : END;
        return decision;
    }

    private initializeWorkflow() {
        const dentistBriefLookupToolNode = new ToolNode<typeof this.GraphState.State>([dentistBriefLookupTool]);
        const graphBuilder = new StateGraph(this.GraphState);
        this.workflow = graphBuilder
            .addNode("mainRouter", MainRouterAgent.callNode)
            .addNode("dentistDepartmentRouter", DentistDepartmentRouterAgent.callNode)
            .addNode("eyeDepartmentRouter", EyeDepartmentRouterAgent.callNode)
            .addNode("dentistPdfAgent", DentistDepartmentPdfAgent.callNode)
            .addNode("dentistPdfTools", dentistBriefLookupToolNode)
            .addConditionalEdges("dentistPdfAgent", this.shouldContinue.bind(this))
            .addEdge("dentistPdfTools", "dentistPdfAgent")
            .addEdge(START, "mainRouter")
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

        let content = (lastMessage?.content ?? "").toString();

        content = content.replace(/```json\s*/g, "").replace(/```\s*/g, "");

        const parsedData = JSON.parse(content);

        return { message: parsedData.message, threadId }
    }



}

export default HospitalSupporterAgent;
