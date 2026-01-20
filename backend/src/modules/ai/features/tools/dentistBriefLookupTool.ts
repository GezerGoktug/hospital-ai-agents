import { tool } from "langchain";
import { DentistBriefVectorStore } from "../seed/seed-dentist-department-info";

interface IDentistBriefLookupToolInput {
    query: string,
    n?: number,
}

export const dentistBriefLookupTool = tool(
    async (input) => {
        const { query, n = 5 } = input as IDentistBriefLookupToolInput;

        const vectorStore = await DentistBriefVectorStore.getVectorStore();

        const results = await vectorStore.similaritySearchWithScore(query, 50);
        if (!results.length) {
            return {
                message: "No relevant info found in dentist department documents.",
                results: [],
            };
        }

        const topResults = results.slice(0, n).map(([doc, score]) => ({
            content: doc.pageContent,
            similarity: Number(score.toFixed(4)),
            metadata: doc.metadata,
        }));

        return {
            message: `Found ${topResults.length} relevant sections from dentisr docs.`,
            results: topResults,
        };
    },
    {
        name: "dentist_brief_lookup",
        description: "Search dentist PDF documents for relevant answers",
        schema: {
            type: "object",
            properties: {
                query: { type: "string" },
                n: { type: "number", default: 5 },
            },
            required: ["query"],
        },
    }
)