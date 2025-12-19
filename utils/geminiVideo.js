import fs from "fs";
import { GoogleGenerativeAI } from "@google/generative-ai";

if (!process.env.GOOGLE_API_KEY) {
  console.error("❌ GOOGLE_API_KEY is missing! Check your .env file.");
}

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash"
});

export async function analyzeVideoFrames(frames) {
  try {
    if (!frames || frames.length === 0) {
      throw new Error("No frames provided");
    }

    const prompt = `
Hãy phân tích các frame và ước tính số calories tiêu hao. 
Chỉ trả về con số, không kèm mô tả.
    `;

    const images = frames.map(file => ({
      inlineData: {
        data: fs.readFileSync(file).toString("base64"),
        mimeType: "image/jpeg",
      }
    }));

    const result = await model.generateContent([prompt, ...images]);

    return result.response.text().trim();

  } catch (err) {
    console.error("❌ Gemini video analysis error:", err.message || err);
    throw new Error("Không phân tích được video");
  }
}
