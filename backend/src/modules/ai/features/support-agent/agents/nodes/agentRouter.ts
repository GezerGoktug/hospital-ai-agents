import { Command, END } from "@langchain/langgraph";
import { IAgentState } from "..";


const routingAgentByState = (state: IAgentState) => {
    if (state.promptDepartmentCategory) {
        if (state.userIntent === "GENERAL_INFO")
            return "departmentBriefLookupAgent";
        else if (state.userIntent === "APPOINTMENT")
            return "appointmentAgent";
        else
            return END;
    }
    return END;
}

class AgentRouter {
    public static callNode(state: IAgentState) {
        return new Command({
            goto: routingAgentByState(state)
        });
    }
}

export default AgentRouter;