import ChatLog from "../models/ChatLog.js";
import Activity from "../models/Activity.js";
import { getAISuggestion } from "../utils/aiHelper.js";

export const chatWithAI = async (req, res) => {
    try {
        const { userId, message, context = {}, userProfile = {} } = req.body;

        if (!userId) {
            return res.status(400).json({ error: "Missing userId" });
        }

        // 1) Lấy 7 ngày gần nhất
        const last7 = await Activity.find({ userId })
            .sort({ date: -1 })
            .limit(7);

        // 2) Chuẩn hoá dữ liệu cho AI
        const activity7Days = last7.map(a => ({
            date: a.date,
            steps: a.steps,
            distanceKm: (a.distance / 1000).toFixed(2),
            calories: Math.round(a.calories),
        }));

        // 3) Tính xu hướng 7 ngày
        const trend = (() => {
            if (activity7Days.length < 2) return "Không đủ dữ liệu";

            const first = activity7Days[activity7Days.length - 1].steps;
            const last = activity7Days[0].steps;

            if (last > first * 1.1) return "Tăng";
            if (last < first * 0.9) return "Giảm";
            return "Ổn định";
        })();

        // 4) Ghép toàn bộ context
        const enhancedContext = {
            ...context,
            userProfile,
            last7Days: activity7Days,
            trend7days: trend
        };

        // 5) Gửi vào AI
        const aiResponse = await getAISuggestion(enhancedContext, message);

        // 6) Lưu log
        await ChatLog.create({
            userId,
            message,
            aiResponse,
            context: enhancedContext
        });

        res.json({
            aiResponse,
            last7Days: activity7Days,
            trend7days: trend
        });

    } catch (error) {
        console.error("Chat error:", error);
        res.status(500).json({ error: error.message });
    }
};
