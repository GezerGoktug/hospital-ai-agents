import { tool } from "langchain";
import { BriefVectorStore } from "../seed/seed-department-info";
import { getDepartmentByInputDepartmentName } from "../../utils";

interface IBriefLookupToolInput {
    query: string,
    department: "DENTIST" | "EYE",
}

const briefLookupTool = tool(
    async (input) => {
        const { query, department } = input as IBriefLookupToolInput;

        try {
            const vectorStore = await BriefVectorStore.getVectorStore(department);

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
        name: "brief_lookup",
        description: "Search PDF documents for relevant answers",
        schema: {
            type: "object",
            properties: {
                query: { type: "string" },
                department: { type: "string", enum: ["DENTIST", "EYE"] }
            },
            required: ["query", "department"],
        },
    }
)


export default briefLookupTool;