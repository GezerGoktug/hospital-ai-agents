import "dotenv/config";
import express, { Request, Response } from "express"
import cors from "cors";
import mainRouter from "./routes";
import { DentistBriefVectorStore } from "./modules/ai/features/seed/seed-dentist-department-info";
import connectDb from "./modules/ai/config/db";
import Doctor from "./modules/ai/models/doctor.model";
import Appointment from "./modules/ai/models/appointment.model";
import mongoose from "mongoose";

const app = express();

connectDb();

app.use(cors({
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    origin: process.env.CLIENT_URL
}))

app.use(express.json());
app.use(express.urlencoded({ extended: true }))

app.use("/api", mainRouter);

app.get("/health", async (req: Request, res: Response) => {
    console.log("Server successfully running");

    // await DentistBriefVectorStore.seedDentistBriefVectorSctore()

    // const vectorStore = await DentistBriefVectorStore.getVectorStore();

    // const results = await vectorStore.similaritySearchWithScore("website", 10);
    // console.log("res => ",results);
    /*
     await Appointment.insertMany([
    {
        "appointmentDate": "2026-05-10T10:00:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4eaab0a35c91deaaa7",
        "createdAt": "2026-05-07T08:00:00.000Z"
    },
    {
        "appointmentDate": "2026-05-10T10:30:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4eaab0a35c91deaaa7",
        "createdAt": "2026-05-07T08:05:00.000Z"
    },
    {
        "appointmentDate": "2026-05-11T09:00:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4faab0a35c91deaaa9",
        "createdAt": "2026-05-07T09:30:00.000Z"
    },
    {
        "appointmentDate": "2026-05-11T09:30:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4faab0a35c91deaaa9",
        "createdAt": "2026-05-07T09:35:00.000Z"
    },
    {
        "appointmentDate": "2026-05-12T14:00:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4eaab0a35c91deaaa7",
        "createdAt": "2026-05-07T10:00:00.000Z"
    },
    {
        "appointmentDate": "2026-05-13T16:00:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4faab0a35c91deaaa9",
        "createdAt": "2026-05-07T11:15:00.000Z"
    },
    {
        "appointmentDate": "2026-05-14T11:00:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4eaab0a35c91deaaa7",
        "createdAt": "2026-05-07T12:00:00.000Z"
    },
    {
        "appointmentDate": "2026-05-15T15:30:00.000Z",
        "duration": 30,
        "department": "Dentist",
        "doctor": "69fc6e4faab0a35c91deaaa9",
        "createdAt": "2026-05-07T13:45:00.000Z"
    }
])*/
         


    const response = await Appointment.find({
        doctor: new mongoose.Types.ObjectId("69fc6e4eaab0a35c91deaaa7"),
        appointmentDate: { $lt: new Date() }
    })
    .populate("doctor") 



    return res.status(200).json({ message: "Server successfully running", response })
})

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server starting on ${PORT}`));