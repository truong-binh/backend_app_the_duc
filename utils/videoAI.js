import OpenAI from "openai";
import fs from "fs";
import { extractFrames } from "./extractFrames.js";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export const analyzeVideoCalories = async (videoPath) => {

    // 1) Extract frames
    const frames = await extractFrames(videoPath, "frames");

    // 2) Upload từng frame lên OpenAI
    const uploadImages = await Promise.all(
        frames.map(f =>
            openai.files.create({
                file: fs.createReadStream(f),
                purpose: "vision"
            })
        )
    );

    // 3) Tạo message list chứa nhiều ảnh
    const content = [
        {
            type: "text",
            text: "Hãy phân tích chuỗi ảnh này (trích từ video tập luyện) và ước tính calo tiêu hao."
        },
        ...uploadImages.map(f => ({
            type: "file",
            file_id: f.id
        }))
    ];

    // 4) Gửi cho GPT-4o
    const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
            { role: "system", content: "Bạn là chuyên gia thể hình AI." },
            { role: "user", content }
        ]
    });

    const output = response.choices[0].message.content;

    // 5) Lấy số calorie
    const match = output.match(/(\d+(\.\d+)?)/);
    const calories = match ? parseFloat(match[0]) : 0;

    return calories;
};
