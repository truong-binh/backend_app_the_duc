// routes/trendRoutes.js
import express from "express";
import { analyzeLongTrend } from "../controllers/trendController.js";

const router = express.Router();

router.post("/long", analyzeLongTrend);

export default router;
