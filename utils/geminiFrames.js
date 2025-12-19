import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GOOGLE_API_KEY) {
  console.error("❌ GOOGLE_API_KEY is missing! Check your .env file.");
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

export async function analyzeFramesWithGemini(frames) {
  try {
    if (!frames || frames.length === 0) {
      throw new Error("No frames provided");
    }

    const imageParts = frames.map(path => ({
      inlineData: {
        data: fs.readFileSync(path).toString("base64"),
        mimeType: "image/jpeg"
      }
    }));

    const prompt = `
Bạn là AI phân tích vận động để ước tính calories.
Hãy xem các ảnh (frame video) và ước lượng số calories tiêu hao.
Chỉ trả về một con số duy nhất.
    `;

    const result = await model.generateContent([prompt, ...imageParts]);
    const text = result.response.text().trim();

    return text;

  } catch (err) {
    console.error("❌ Gemini frame analysis error:", err.message || err);
    throw new Error("Không phân tích được video");
  }
}
