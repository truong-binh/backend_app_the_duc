import mongoose from "mongoose";

const insightSchema = new mongoose.Schema({
    userId: String,
    overview: String,
    suggestions: [String],
    target: String,
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Insight", insightSchema);
