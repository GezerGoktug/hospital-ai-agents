import { Command, END } from "@langchain/langgraph";
import { IGraphState } from "..";


const routingAgentByState = (state: IGraphState) => {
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

class AgentRouter {
    public static callNode(state: IGraphState) {
        return new Command({
            goto: routingAgentByState(state)
        });
    }
}

export default AgentRouter;