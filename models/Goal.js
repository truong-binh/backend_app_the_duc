import mongoose from "mongoose";

const goalSchema = new mongoose.Schema({
    userId: String,
    stepGoal: Number,
    calGoal: Number,
    planStart: String,
    planEnd: String,
});

export default mongoose.model("Goal", goalSchema);
