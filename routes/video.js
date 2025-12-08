import express from "express";
import multer from "multer";
import fs from "fs";
import path from "path";
import { extractFrames } from "../utils/videoFrames.js";
import { analyzeFramesWithGemini } from "../utils/geminiFrames.js";
import Activity from "../models/Activity.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });

router.post("/calc-calories", upload.single("video"), async (req, res) => {
  try {
    const file = req.file;
    const userId = req.body.userId || "anonymous";

    if (!file)
      return res.status(400).json({ error: "Vui lòng upload video!" });

    // 1. Tách frame
    const frameDir = `frames_${Date.now()}`;
    const frames = await extractFrames(file.path, frameDir);

    // 2. Gọi AI
    const aiResult = await analyzeFramesWithGemini(frames);

    // AI trả về 1 chuỗi nên phải convert
    const caloriesNumber = parseFloat(aiResult);

    if (isNaN(caloriesNumber)) {
      throw new Error("AI không trả đúng số calo");
    }

    // 3. Lưu vào database
    const today = new Date().toISOString().slice(0, 10);

    await Activity.updateOne(
      { userId, date: today },
      { $inc: { calories: caloriesNumber } },
      { upsert: true }
    );

    // 4. Xoá file tạm
    fs.unlinkSync(file.path);
    fs.rmSync(frameDir, { recursive: true, force: true });

    return res.json({
      success: true,
      calories: caloriesNumber,
      rawAI: aiResult,
    });
  } catch (err) {
    console.error("Video analysis error:", err);
    return res.status(500).json({ error: err.message });
  }
});

export default router;
