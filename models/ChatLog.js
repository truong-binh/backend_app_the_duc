import mongoose from "mongoose";

const chatLogSchema = new mongoose.Schema({
    userId: String,
    message: String,
    aiResponse: String,
    context: Object,
    timestamp: { type: Date, default: Date.now },
});

export default mongoose.model("ChatLog", chatLogSchema);
