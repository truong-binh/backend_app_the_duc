// controllers/trendController.js

import Activity from "../models/Activity.js";
import { computeTrend } from "../utils/trendUtils.js";
import { analyzeUserFitness } from "../utils/aiAnalytics.js";

export async function analyzeLongTrend(req, res) {
    try {
        const { userId, days = 90, userProfile = {} } = req.body;

        console.log("📊 Trend analysis request:", { userId, days });

        if (!userId) {
            console.error("❌ Missing userId in request");
            return res.status(400).json({ error: "Missing userId" });
        }

        const since = new Date();
        since.setDate(since.getDate() - days);
        const sinceStr = since.toISOString().slice(0, 10);

        const daily = await Activity.aggregate([
            { $match: { userId, date: { $gte: sinceStr } } },
            { $group: {
                _id: "$date",
                steps: { $sum: "$steps" },
                distance_m: { $sum: "$distance_m" },
                calories: { $sum: "$calories" }
            }},
            { $sort: { _id: 1 } }
        ]);

        const formatted = daily.map(d => ({
            date: d._id,
            steps: d.steps || 0,
            distance_m: d.distance_m || 0,
            calories: d.calories || 0
        }));

        if (formatted.length === 0) {
            console.log(`⚠️ No data found for userId: ${userId}, days: ${days}`);
            return res.status(404).json({ message: "Không đủ dữ liệu." });
        }

        console.log(`✅ Found ${formatted.length} days of data for trend analysis`);

        // Tính trend TRƯỚC khi tạo trendSummary (chỉ cần steps cho trend)
        const trend = computeTrend(formatted, 7);

        // Tạo trendSummary SAU KHI đã có trend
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

        // AI summary - đổi tên từ 'ai' thành 'insight' để khớp với Android model
        // Lấy 14 ngày gần nhất với đầy đủ thông tin (steps, distance_m, calories)
        let insight;
        try {
            insight = await analyzeUserFitness(formatted.slice(-14), userProfile);
        } catch (aiError) {
            console.error("⚠️ AI analysis failed, using fallback:", aiError.message);
            insight = {
                overview: "Không thể phân tích AI lúc này.",
                suggestions: ["Vui lòng thử lại sau."],
                target: "Không có dữ liệu"
            };
        }

        console.log("✅ Trend analysis completed successfully");

        return res.json({
            message: "OK",
            trend,
            trendSummary,
            insight  // Đổi từ 'ai' thành 'insight' để khớp với TrendResponse.java
        });
    } catch (e) {
        console.error("Trend analysis error:", e);
        res.status(500).json({ error: e.message });
    }
}
