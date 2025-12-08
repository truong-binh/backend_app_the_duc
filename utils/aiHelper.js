import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export const getAISuggestion = async (context, message) => {
    const { last7Days = [], trend7days, userProfile = {} } = context;

    const prompt = `
Bạn là HUẤN LUYỆN VIÊN THỂ HÌNH AI CAO CẤP.
Nhiệm vụ: đưa ra lời khuyên NGẮN GỌN, DỄ HIỂU, CÓ ĐỘNG LỰC và DỰA TRÊN DỮ LIỆU.

=====================
📌 DỮ LIỆU NGƯỜI DÙNG (7 ngày)
${JSON.stringify(last7Days, null, 2)}

📌 XU HƯỚNG 7 NGÀY: ${trend7days}

📌 THÔNG TIN NGƯỜI DÙNG:
${JSON.stringify(userProfile)}

📌 CÂU HỎI NGƯỜI DÙNG:
"${message}"
=====================

Hãy trả lời theo format:

1) **Nhận xét tổng quan**  
- Phân tích độ ổn định, mức độ vận động, sự tiến bộ hoặc giảm sút.
- Nếu dữ liệu thấp → động viên nhẹ nhàng.
- Nếu dữ liệu tốt → khen và đề xuất duy trì.

2) **Coach & Động lực**  
- Một câu nói truyền động lực, kiểu PT chuyên nghiệp.

3) **Mục tiêu đề xuất hôm nay**  
- Dựa theo trung bình 7 ngày → đề xuất bước chân (bước), cal, hoặc thời gian đi bộ.

4) **Gợi ý cải thiện ngay**  
- 2–3 gợi ý nhỏ: ví dụ tăng thêm 500 bước, chia nhỏ buổi đi bộ, uống nước, giãn cơ.

5) **Trả lời câu hỏi của người dùng**  
- Liên hệ trực tiếp dữ liệu cá nhân & câu hỏi họ hỏi.

Trả lời bằng **TIẾNG VIỆT** và KHÔNG dài dòng.
`;

    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }],
    });

    return completion.choices[0].message.content;
};
