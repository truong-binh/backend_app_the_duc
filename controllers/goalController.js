import Goal from "../models/Goal.js";

export const getGoals = async (req, res) => {
    try {
        const goals = await Goal.find();
        res.status(200).json(goals);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

export const createGoal = async (req, res) => {
    try {
        const { userId, stepGoal, calGoal, planStart, planEnd } = req.body;
        const goal = new Goal({
            userId,
            stepGoal,
            calGoal,
            planStart,
            planEnd,
        });
        await goal.save();
        res.status(201).json(goal);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
