import { Command, END } from "@langchain/langgraph";
import { IAgentState } from ".";


class DentistDepartmentRouterAgent {
    public static callNode(state: IAgentState) {        
        return new Command({
            goto: state.userIntent === "GENERAL_INFO"
                ? "dentistPdfAgent"
                : state.userIntent === "APPOINTMENT"
                    ? "dentistAppointmentAgent"
                    : END
        });
    }
}

export default DentistDepartmentRouterAgent;