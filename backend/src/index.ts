import "dotenv/config";
import express, { Request, Response } from "express"
import cors from "cors";
import mainRouter from "./routes";

const app = express();

app.use(cors({
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    origin: process.env.CLIENT_URL
}))

app.use("/api", mainRouter);

app.get("/health", (req: Request, res: Response) => {
    console.log("Server successfully running");
    res.status(200).json({ message: "Server successfully running" })
})

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => console.log(`Server starting on ${PORT}`));