import mongoose from "mongoose";

const intervalSchema = new mongoose.Schema({
      start: Date,
      end: Date,
      steps: Number,
});

const activitySchema = new mongoose.Schema({
      userId: String,
      date: String,
      steps: Number,
      distance_m: Number,
      calories: Number,
      source: [String],
      intervals: [intervalSchema],
      // Các trường mới cho sức khỏe và loại hoạt động
      activityType: {
            type: String,
            enum: [
                  "walking",
                  "running",
                  "cycling",
                  "swimming",
                  "football",
                  "basketball",
                  "tennis",
                  "yoga",
                  "gym",
                  "other",
            ],
            default: "walking",
      },
      heartRate: {
            avg: Number, // Nhịp tim trung bình
            max: Number, // Nhịp tim tối đa
            min: Number, // Nhịp tim tối thiểu
      },
      duration: Number, // Thời gian hoạt động (phút)
      intensity: {
            // Cường độ hoạt động
            type: String,
            enum: ["low", "moderate", "high"],
            default: "moderate",
      },
      notes: String, // Ghi chú thêm
      createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Activity", activitySchema);
