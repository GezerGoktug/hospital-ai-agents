import callGoogleGenAIEmbeddingsModel from "../models/embeddings";
import { Chroma } from "@langchain/community/vectorstores/chroma"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { PDFLoader } from "@langchain/community/document_loaders/fs/pdf";
import { DepartmentType } from "../../../types";

const getCollectionNameByDepartment = (department: DepartmentType) => {
    switch (department) {
        case "EYE":
            return "hospital-ai-agents-eye";
        case "DENTIST":
            return "hospital-ai-agents-dentist";
        default:
            break;
    }
}

const getPdfPathNameByDepartment = (department: DepartmentType) => {
    switch (department) {
        case "EYE":
            return "public/metropol_city_hospital_eye_department_guide.pdf";
        case "DENTIST":
            return "public/metropol_city_hospital_dental_department_guide.pdf";
        default:
            break;
    }
}



export class BriefVectorStore {
    private static readonly embeddingModel = callGoogleGenAIEmbeddingsModel;

    private static vectorStores: Record<DepartmentType, Chroma> | Record<string, never> = {};

    public static async loadBriefVectorStore(department: DepartmentType) {
        try {
            const vectorStore = await Chroma.fromExistingCollection(this.embeddingModel, {
                collectionName: getCollectionNameByDepartment(department)
            });
            this.vectorStores[department] = vectorStore;
        } catch (err) {
            await this.seedBriefVectorSctore(department)
        }
    }

    public static async seedBriefVectorSctore(department: DepartmentType) {
        const pdfLoader = new PDFLoader(getPdfPathNameByDepartment(department) as DepartmentType);
        const companyBriefPdf = await pdfLoader.load();

        const fullText = companyBriefPdf.map(p => p.pageContent).join("\n\n");

        const splitter = new RecursiveCharacterTextSplitter({
            chunkSize: 500,
            chunkOverlap: 100,
            separators: ["\n\n", "\n", ". "]
        });

        const splitDocs = await splitter.createDocuments([fullText]);

        const vectorStore = new Chroma(this.embeddingModel, {
            collectionName: getCollectionNameByDepartment(department)
        });

        await vectorStore.addDocuments(splitDocs);
        this.vectorStores[department] = vectorStore;
    }

    public static async getVectorStore(department: DepartmentType) {
        if (this.vectorStores[department]) {
            return this.vectorStores[department];
        }
        else {
            await this.loadBriefVectorStore(department);
        }

        return this.vectorStores[department]!;
    }
}