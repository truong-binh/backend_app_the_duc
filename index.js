import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import bodyParser from "body-parser";
import cron from "node-cron";
import connectDB from "./config/db.js";

// Import routes
import analyticsRoutes from "./routes/analyticsRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import goalRoutes from "./routes/goalRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";

// Import models và utils cho cron
import Activity from "./models/Activity.js";
import Insight from "./models/Insight.js";
import { analyzeUserFitness } from "./utils/aiAnalytics.js";

import userRoutes from "./routes/userRoutes.js";
import trendRoutes from "./routes/trendRoutes.js";
import workoutRoutes from "./routes/workoutRoutes.js";
import videoRoutes from "./routes/video.js";

dotenv.config();

// 🧩 Khởi tạo express app
const app = express();

// 🧱 Middleware
app.use(cors());
app.use(bodyParser.json({ limit: "10mb" }));

// 🗄️ Kết nối MongoDB
connectDB();

// 🚀 Routes
app.use("/api/v1/analytics", analyticsRoutes);
app.use("/api/v1/activity", activityRoutes);
app.use("/api/v1/goals", goalRoutes);
app.use("/api/v1/chat", chatRoutes);
app.use("/api/v1/trend", trendRoutes);
app.use("/workout", workoutRoutes);
app.use("/video", videoRoutes);

// 🧭 Test route
app.get("/", (req, res) => {
    res.send("🏋️‍♂️ Fitness AI Backend is running...");
});

app.use("/api/v1/users", userRoutes);

// ⏰ Cron job tự động phân tích mỗi ngày lúc 6h sáng
cron.schedule("0 6 * * *", async () => {
    console.log("🔄 Đang chạy phân tích dữ liệu hằng ngày...");
    try {
        const userIds = await Activity.distinct("userId");
        for (const userId of userIds) {
            const data = await Activity.find({ userId })
                .sort({ date: -1 })
                .limit(7);
            if (data.length === 0) continue;
            const result = await analyzeUserFitness(data, {});
            await Insight.create({ userId, ...result });
        }
        console.log("✅ Đã lưu gợi ý AI cho tất cả người dùng.");
    } catch (err) {
        console.error("❌ Cron Job Error:", err.message);
    }
});

// 🚪 Khởi động server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
