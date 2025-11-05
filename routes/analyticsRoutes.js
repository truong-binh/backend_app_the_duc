import express from "express";
import { analyzeUserData } from "../controllers/analyticsController.js";

const router = express.Router();

router.post("/", analyzeUserData);

export default router;
