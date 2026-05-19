import express from "express";
import aiRouter from "../modules/ai/routes/ai.route";
import connectorsRouter from "../modules/connectors/routes";

const router = express.Router();

router.use("/ai", aiRouter);
router.use("/connectors", connectorsRouter);

export default router;