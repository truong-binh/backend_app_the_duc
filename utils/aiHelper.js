import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export const getAISuggestion = async (context, message) => {
    const prompt = `
Bạn là huấn luyện viên thể hình AI.
Ngữ cảnh: ${JSON.stringify(context)}
Người dùng: "${message}"
Hãy trả lời thân thiện, ngắn gọn và hữu ích.
`;

    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
    });

    return completion.choices[0].message.content;
};
