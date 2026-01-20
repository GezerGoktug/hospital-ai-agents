import { IAgentState } from ".";


class EyeDepartmentRouterAgent {

    public static callNode(state: IAgentState) {
        console.log("eye router ", state);

        return {};
    }
}

export default EyeDepartmentRouterAgent;