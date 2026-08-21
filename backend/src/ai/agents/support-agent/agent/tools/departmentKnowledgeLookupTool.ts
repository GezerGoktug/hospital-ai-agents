import { tool } from "langchain";
import { DepartmentKnowledgeVectorStore } from "../seed/seed-department-knowledge-vector-store";
import { getDepartmentByInputDepartmentName } from "../../../../shared/utils";

interface IDepartmentKnowledgeLookupToolInput {
    query: string,
    department: "DENTAL" | "EYE",
}

const departmentKnowledgeLookupTool = tool(
    async (input) => {
        const { query, department } = input as IDepartmentKnowledgeLookupToolInput;

        try {
            const vectorStore = await DepartmentKnowledgeVectorStore.getVectorStore(department);

            if (vectorStore === undefined) {
                return {
                    message: `No relevant info found in ${getDepartmentByInputDepartmentName(department)?.toLowerCase()} department documents`,
                    results: [],
                };
            }

            const results = await vectorStore.similaritySearchWithScore(query, 10);

            if (!results.length) {
                return {
                    message: `No relevant info found in ${getDepartmentByInputDepartmentName(department)?.toLowerCase()} department documents`,
                    results: [],
                };
            }

            const topResults = results.reverse().map(([doc, score]) => ({
                content: doc.pageContent,
                similarity: Number(score.toFixed(4)),
                metadata: doc.metadata,
            }));

            return {
                message: `Found ${topResults.length} relevant sections from ${getDepartmentByInputDepartmentName(department)?.toLowerCase()} docs.`,
                results: topResults,
            };
        } catch (error) {
            return {
                message: `A error occurred when search at ${getDepartmentByInputDepartmentName(department)?.toLowerCase()} pdf vector store`,
                results: []
            }
        }

    },
    {
        name: "department_knowledge_lookup",
        description: "Search knowledge where department pdf docs for relevant answers",
        schema: {
            type: "object",
            properties: {
                query: { type: "string" },
                department: { type: "string", enum: ["DENTAL", "EYE"] }
            },
            required: ["query", "department"],
        },
    }
)


export default departmentKnowledgeLookupTool;