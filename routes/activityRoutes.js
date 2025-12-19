import express from "express";
import {
    uploadActivity,
    getUserActivities,
} from "../controllers/activityController.js";
const router = express.Router();

router.post("/", uploadActivity);
router.get("/:userId", getUserActivities);

export default router;
