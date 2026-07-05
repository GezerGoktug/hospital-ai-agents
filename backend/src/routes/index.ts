import express from "express";
import { aiRouter } from "../modules/ai";
import { connectorsRouter } from "../modules/connectors";
import { appointmentRouter } from "../modules/appointments";

const router = express.Router();

router.use("/ai", aiRouter);
router.use("/connectors", connectorsRouter);
router.use("/appointments", appointmentRouter);

export default router;