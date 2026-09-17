import { Router } from "express";
import { handleResearchStream } from "../controllers/research.controller.js";
import { validateResearchQuery } from "../middlewares/validateQuery.middleware.js";

const router = Router();

router.post("/research", validateResearchQuery, handleResearchStream);

export default router;