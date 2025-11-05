import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    age: Number,
    height: Number,
    weight: Number,
    gender: { type: String, enum: ["male", "female", "other"] },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("User", userSchema);
