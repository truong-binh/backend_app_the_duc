import express from "express";
import Activity from "../models/Activity.js";
import Goal from "../models/Goal.js";
import OpenAI from "openai";

const router = express.Router();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// =================== AI WORKOUT GENERATOR =====================

router.post("/generate", async (req, res) => {
    try {
        const { userId, availableMinutes = 20 } = req.body;

        if (!userId) {
            return res.status(400).json({ error: "Missing userId" });
        }

        // 1. Lấy dữ liệu 7 ngày
        const last7 = await Activity.find({ userId })
            .sort({ date: -1 })
            .limit(7);

        const summary = last7.map(a => ({
            date: a.date,
            steps: a.steps,
            distanceKm: (a.distance / 1000).toFixed(2),
            calories: Math.round(a.calories)
        }));

        // 2. Lấy mục tiêu người dùng
        const goal = await Goal.findOne({ userId }).sort({ createdAt: -1 });

        // 3. Prompt gửi AI
        const aiPrompt = `
Bạn là HLV cá nhân chuyên nghiệp.
Hãy tạo bài tập cá nhân hóa cho người dùng dựa trên:

=== DỮ LIỆU 7 NGÀY ===
${JSON.stringify(summary, null, 2)}

=== MỤC TIÊU ===
${goal ? JSON.stringify(goal, null, 2) : "Không có"}

=== THỜI GIAN NGƯỜI DÙNG CÓ SẴN ===
${availableMinutes} phút

=== YÊU CẦU TRẢ LỜI ===
Hãy trả về dạng JSON như sau:

{
  "warmup": [
    {"name": "", "duration": 2, "instruction": ""},
    ...
  ],
  "main": [
    {"name": "", "duration": 5, "instruction": ""},
    ...
  ],
  "cooldown": [
    {"name": "", "duration": 3, "instruction": ""},
    ...
  ],
  "totalMinutes": 20,
  "note": "Gợi ý ngắn gọn dựa trên dữ liệu người dùng"
}

⚠️ Tổng thời gian <= availableMinutes.
⚠️ Nội dung phù hợp mức vận động thực tế của người dùng.

Trả lời JSON THUẦN KHÔNG kèm text.
        `;

        // 4. Gửi AI
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "user", content: aiPrompt }
            ]
        });

        const raw = response.choices[0].message.content
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();

        const workout = JSON.parse(raw);

        res.json({
            workout,
            last7Days: summary,
            goal
        });

    } catch (err) {
        console.log("Workout AI error:", err);
        res.status(500).json({ error: err.message });
    }
});

export default router;
