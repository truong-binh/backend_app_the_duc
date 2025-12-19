import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

/**
 * Hàm gọi AI để phân tích dữ liệu tập luyện và sinh gợi ý.
 * @param {Array} activityData - Dữ liệu hoạt động 7 ngày gần nhất của user.
 * @param {Object} userProfile - Thông tin người dùng (tuổi, giới tính, mục tiêu,...)
 */
export const analyzeUserFitness = async (activityData, userProfile) => {
    const summary = activityData
        .map(
            (a) =>
                `Ngày ${a.date}: ${a.steps} bước, ${a.distance_m}m, ${a.calories} cal.`
        )
        .join("\n");

    const prompt = `
Bạn là huấn luyện viên AI cá nhân.
Dưới đây là dữ liệu tập luyện của người dùng trong 7 ngày qua:
${summary}

Thông tin người dùng:
${JSON.stringify(userProfile)}

Hãy:
1. Đưa ra nhận xét tổng quan (ngắn gọn, thân thiện).
2. Đưa ra 1-2 gợi ý cụ thể để cải thiện sức khỏe hoặc duy trì phong độ.
3. Đưa ra 1 chỉ số khuyến nghị (ví dụ: bước/ngày hoặc cal/ngày).

Trả về kết quả theo định dạng JSON sau:
{
  "overview": "...",
  "suggestions": ["...", "..."],
  "target": "..."
}
`;

    const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
    });

    try {
        // Trích xuất JSON từ phản hồi AI
        const text = response.choices[0].message.content
            .replace(/```json/g, "")
            .replace(/```/g, "")
            .trim();
        const json = JSON.parse(text);
        return json;
    } catch (e) {
        return {
            overview: "Không phân tích được dữ liệu.",
            suggestions: ["Vui lòng thử lại sau."],
            target: "Không có dữ liệu",
        };
    }
};
