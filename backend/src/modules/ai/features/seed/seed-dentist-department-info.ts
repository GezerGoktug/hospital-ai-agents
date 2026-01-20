import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import callGoogleGenAIEmbeddingsModel from "../models/embeddings";
// 1. MemoryStore import edildi (Faiss yerine)
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import fs from "fs";

export class DentistBriefVectorStore {
    private static readonly embeddingModel: GoogleGenerativeAIEmbeddings = callGoogleGenAIEmbeddingsModel;
    
    private static readonly vectorStorePath: string = "public/dentist_vector_store.json";
    
    private static vectorStore: MemoryVectorStore | null = null;

    public static async loadDentistBriefVectorStore() {
        const rawData = fs.readFileSync(this.vectorStorePath, "utf-8");
        const vectorData = JSON.parse(rawData);

        const store = new MemoryVectorStore(this.embeddingModel);

        (store as any).memoryVectors = vectorData;

        this.vectorStore = store;
    }

    public static async seedDentistBriefVectorSctore() {
        const pdfLoader = new PDFLoader("public/metropol_city_hospital_dental_department_guide.pdf");
        const companyBriefPdf = await pdfLoader.load();

        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 500,
            chunkOverlap: 50
        });

        const splitDocs = await splitter.splitDocuments(companyBriefPdf);

        const newVectorStore = await MemoryVectorStore.fromDocuments(
            splitDocs,
            this.embeddingModel
        );

        const vectors = (newVectorStore as any).memoryVectors;
        fs.writeFileSync(this.vectorStorePath, JSON.stringify(vectors));

        this.vectorStore = newVectorStore;
        
    }

    public static async getVectorStore() {
        if (this.vectorStore) {
            return this.vectorStore;
        }

        if (fs.existsSync(this.vectorStorePath)) {
            await this.loadDentistBriefVectorStore();
        } 
        else {
            await this.seedDentistBriefVectorSctore();
        }

        return this.vectorStore!;
    }
}