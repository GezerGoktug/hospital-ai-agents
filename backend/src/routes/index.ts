import express from "express";
import aiRouter from "../modules/ai/routes/ai.route";

const router = express.Router();

router.use("/ai", aiRouter);

export default router;