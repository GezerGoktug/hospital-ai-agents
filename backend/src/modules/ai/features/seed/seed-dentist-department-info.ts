import callGoogleGenAIEmbeddingsModel from "../models/embeddings";
import { Chroma } from "@langchain/community/vectorstores/chroma"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";

export class DentistBriefVectorStore {
    private static readonly embeddingModel = callGoogleGenAIEmbeddingsModel;

    private static vectorStore: Chroma | null = null;

    public static async loadDentistBriefVectorStore() {
        try {
            const vectorStore = await Chroma.fromExistingCollection(this.embeddingModel, {
                collectionName: "hospital-ai-agents-dentist"
            });
            this.vectorStore = vectorStore;
        } catch (err) {            
            await this.seedDentistBriefVectorSctore()
        }
    }

    public static async seedDentistBriefVectorSctore() {
        const pdfLoader = new PDFLoader("public/metropol_city_hospital_dental_department_guide.pdf");
        const companyBriefPdf = await pdfLoader.load();

        const fullText = companyBriefPdf.map(p => p.pageContent).join("\n\n");

        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 500,
            chunkOverlap: 100,
            separators: ["\n\n", "\n", ". "]
        });

        const splitDocs = await splitter.createDocuments([fullText]);

        const vectorStore = new Chroma(this.embeddingModel, {
            collectionName: "hospital-ai-agents-dentist"
        });
        
        await vectorStore.addDocuments(splitDocs);
        this.vectorStore = vectorStore;
    }

    public static async getVectorStore() {
        if (this.vectorStore) {
            return this.vectorStore;
        }
        else {
            await this.loadDentistBriefVectorStore();
        }

        return this.vectorStore!;
    }
}