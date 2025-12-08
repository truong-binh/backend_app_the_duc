// controllers/trendController.js

import Activity from "../models/Activity.js";
import { computeTrend } from "../utils/trendUtils.js";
import { analyzeUserFitness } from "../utils/aiAnalytics.js";

export async function analyzeLongTrend(req, res) {
    const trendSummary = `
    Xu hướng đang ${trend.trendLabel === "increasing" ? "tăng mạnh" :
               trend.trendLabel === "decreasing" ? "giảm" : "ổn định"}
                (${trend.percentChange}%).

    Mức độ vận động tổng thể ${
        trend.percentChange > 0
        ? "có cải thiện rõ rệt."
        : trend.percentChange < 0
        ? "đang giảm, cần chú ý hơn."
        : "ổn định trong thời gian qua."
    }

    Độ ổn định: ${trend.consistency}/100.
    Mức dao động giữa các ngày: ${trend.volatility}.
    Chuỗi ngày đạt ≥8000 bước: ${trend.streak}.
    `.trim();
    
    try {
        const { userId, days = 90, userProfile = {} } = req.body;

        const since = new Date();
        since.setDate(since.getDate() - days);
        const sinceStr = since.toISOString().slice(0, 10);

        const daily = await Activity.aggregate([
            { $match: { userId, date: { $gte: sinceStr } } },
            { $group: {
                _id: "$date",
                steps: { $sum: "$steps" }
            }},
            { $sort: { _id: 1 } }
        ]);

        const formatted = daily.map(d => ({
            date: d._id,
            steps: d.steps
        }));

        if (formatted.length === 0)
            return res.status(404).json({ message: "Không đủ dữ liệu." });

        const trend = computeTrend(formatted, 7);

        // AI summary
        const ai = await analyzeUserFitness(formatted.slice(-14), userProfile);

        return res.json({
            message: "OK",
            trend,
            trendSummary,
            ai
        });
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: e.message });
    }

}
