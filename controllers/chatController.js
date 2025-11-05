import ChatLog from "../models/ChatLog.js";
import { getAISuggestion } from "../utils/aiHelper.js";

export const chatWithAI = async (req, res) => {
    try {
        const { userId, message, context } = req.body;
        const aiResponse = await getAISuggestion(context, message);

        await ChatLog.create({ userId, message, aiResponse, context });

        res.json({ aiResponse });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
