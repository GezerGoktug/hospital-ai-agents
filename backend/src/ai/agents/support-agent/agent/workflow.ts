import { Annotation, END, START, StateGraph } from "@langchain/langgraph";
import {
    type BaseMessage,
    AIMessage,
} from "@langchain/core/messages";
import ClassifierAgent from "./sub-agents/classifierAgent";
import { ToolNode } from "@langchain/langgraph/prebuilt";
import AppointmentAgent from "./sub-agents/appointmentAgent";
import AppointmentSaveDb from "./nodes/appointmentSaveDb";
import SyncGoogleCalendar from "./nodes/syncGoogleCalendar";
import {
    checkAvailabilityAppointmentTool,
    availableDoctorsByDepartmentTool,
    departmentKnowledgeLookupTool
} from "./tools";
import DepartmentBriefLookupAgent from "./sub-agents/departmentKnowledgeLookup";
import { DepartmentType, IntentType } from "../types";
import { AGENT_NODES, NODES, TOOL_NODES } from "../constants";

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

const initializeGraphState = () => Annotation.Root({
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

type GraphState = (ReturnType<typeof initializeGraphState>)["State"];

class Workflow {
    private workflow: any = null;

    private GraphState = initializeGraphState();

    private agentRouter(state: GraphState) {
        if (state.department) {
            if (state.userIntent === "GENERAL_INFO")
                return AGENT_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_AGENT;
            else if (state.userIntent === "APPOINTMENT")
                return AGENT_NODES.APPOINTMENT_AGENT;
            else
                return END;
        }
        return END;
    }


    private redirectToAppointmentAgentIsHaveProgress(state: GraphState) {

        if (state.appointmentInfos?.isAppointmentProgress) {
            if (state.appointmentInfos.appointmentDepartment) {
                return AGENT_NODES.APPOINTMENT_AGENT
            }
        }
        return AGENT_NODES.CLASSIFIER_AGENT;
    }

    private departmentBriefLookupToolShouldContinue(state: GraphState) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? TOOL_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_TOOLS : END;
        return decision;
    }

    private appointmentSaveDbShouldContinue(state: GraphState) {
        const decision = state.appointmentInfos?.isAppointmentProgressFinished ? NODES.APPOINTMENT_SAVE_DB : END;
        return decision;
    }

    private isAppointmentSaveDbError(state: GraphState) {
        const decision = state.appointmentInfos?.isSaveDbError ? AGENT_NODES.APPOINTMENT_AGENT : NODES.SYNC_GOOGLE_CALENDAR;
        return decision;
    }

    private appointmentToolShouldContinue(state: GraphState) {
        const lastMessage = state.messages[state.messages.length - 1] as AIMessage;
        const decision = lastMessage?.tool_calls?.length ? TOOL_NODES.APPOINTMENT_TOOLS : this.appointmentSaveDbShouldContinue(state);
        return decision;
    }

    private initializeWorkflow() {
        const departmentKnowledgeLookupToolNode = new ToolNode<GraphState>([departmentKnowledgeLookupTool]);
        const appointmentToolNode = new ToolNode<GraphState>([
            availableDoctorsByDepartmentTool,
            checkAvailabilityAppointmentTool,
        ]);
        const graphBuilder = new StateGraph(this.GraphState);
        this.workflow = graphBuilder
            .addNode(AGENT_NODES.CLASSIFIER_AGENT, ClassifierAgent.callNode)
            .addNode(AGENT_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_AGENT, DepartmentBriefLookupAgent.callNode)
            .addNode(AGENT_NODES.APPOINTMENT_AGENT, AppointmentAgent.callNode)
            .addNode(TOOL_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_TOOLS, departmentKnowledgeLookupToolNode)
            .addNode(TOOL_NODES.APPOINTMENT_TOOLS, appointmentToolNode)
            .addNode(NODES.APPOINTMENT_SAVE_DB, AppointmentSaveDb.callNode)
            .addNode(NODES.SYNC_GOOGLE_CALENDAR, SyncGoogleCalendar.callNode)
            .addEdge(TOOL_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_TOOLS, AGENT_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_AGENT)
            .addEdge(TOOL_NODES.APPOINTMENT_TOOLS, AGENT_NODES.APPOINTMENT_AGENT)
            .addEdge(NODES.SYNC_GOOGLE_CALENDAR, END)
            .addConditionalEdges(AGENT_NODES.CLASSIFIER_AGENT, this.agentRouter.bind(this))
            .addConditionalEdges(AGENT_NODES.DEPARTMENT_KNOWLEDGE_LOOKUP_AGENT, this.departmentBriefLookupToolShouldContinue.bind(this))
            .addConditionalEdges(NODES.APPOINTMENT_SAVE_DB, this.isAppointmentSaveDbError.bind(this))
            .addConditionalEdges(AGENT_NODES.APPOINTMENT_AGENT, this.appointmentToolShouldContinue.bind(this))
            .addConditionalEdges(START, this.redirectToAppointmentAgentIsHaveProgress.bind(this))
    }

    public getWorkflow() {
        if (!this.workflow) {
            this.initializeWorkflow();
        }
        return this.workflow;
    }

}

export default Workflow;