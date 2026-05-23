import { Command, END } from "@langchain/langgraph";
import { IAgentState } from ".";


class AgentRouter {
    public static callNode(state: IAgentState) {        
        return new Command({
            goto: state.userIntent === "GENERAL_INFO"
                ? "pdfAgent"
                : state.userIntent === "APPOINTMENT"
                    ? "appointmentAgent"
                    : END
        });
    }
}

export default AgentRouter;