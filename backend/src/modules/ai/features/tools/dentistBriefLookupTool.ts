import { tool } from "langchain";
import { DentistBriefVectorStore } from "../seed/seed-dentist-department-info";

interface IDentistBriefLookupToolInput {
    query: string,
    n?: number,
}

export const dentistBriefLookupTool = tool(
    async (input) => {
        const { query } = input as IDentistBriefLookupToolInput;

        try {
            const vectorStore = await DentistBriefVectorStore.getVectorStore();

            const results = await vectorStore.similaritySearchWithScore(query, 10);

            if (!results.length) {
                return {
                    message: "No relevant info found in dentist department documents.",
                    results: [],
                };
            }

            const topResults = results.reverse().map(([doc, score]) => ({
                content: doc.pageContent,
                similarity: Number(score.toFixed(4)),
                metadata: doc.metadata,
            }));

            return {
                message: `Found ${topResults.length} relevant sections from dentist docs.`,
                results: topResults,
            };
        } catch (error) {
            return {
                message: "A error occurred when search at dentist pdf vector store",
                results: []
            }
        }

    },
    {
        name: "dentist_brief_lookup",
        description: "Search dentist PDF documents for relevant answers",
        schema: {
            type: "object",
            properties: {
                query: { type: "string" },
            },
            required: ["query"],
        },
    }
)