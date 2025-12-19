import Activity from "../models/Activity.js";
import Insight from "../models/Insight.js";
import { analyzeUserFitness } from "../utils/aiAnalytics.js";

export const analyzeUserData = async (req, res) => {
    try {
        const { userId, userProfile } = req.body;

        // Lấy dữ liệu 7 ngày gần nhất
        const recentData = await Activity.aggregate([
            { $match: { userId } },
            { $sort: { date: -1, steps: -1 } }, // sắp bước lớn nhất cùng ngày sẽ lấy bước lớn nhất
            { $group: { _id: "$date", doc: { $first: "$$ROOT" } } },
            { $sort: { _id: -1 } }, // sắp lại theo ngày giảm dần
            { $limit: 7 },
            { $replaceRoot: { newRoot: "$doc" } },
        ]);

        if (!recentData || recentData.length === 0) {
            return res
                .status(404)
                .json({ message: "Không có dữ liệu hoạt động." });
        }

        // Gọi AI phân tích
        const result = await analyzeUserFitness(recentData, userProfile);

        // Lưu vào MongoDB
        const insight = await Insight.create({
            userId,
            overview: result.overview,
            suggestions: result.suggestions,
            target: result.target,
        });

        res.json({
            message: "✅ Phân tích thành công",
            insight,
        });
    } catch (error) {
        console.error("AI Analytics Error:", error.message);
        res.status(500).json({ error: error.message });
    }
};
