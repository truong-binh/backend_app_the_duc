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
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Activity", activitySchema);
