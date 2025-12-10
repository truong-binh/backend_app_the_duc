import Activity from "../models/Activity.js";

export const uploadActivity = async (req, res) => {
      try {
            const {
                  userId,
                  date,
                  steps,
                  distance_m,
                  calories,
                  source,
                  intervals,
                  activityType,
                  heartRate,
                  duration,
                  intensity,
                  notes,
            } = req.body;

            const activity = new Activity({
                  userId,
                  date,
                  steps,
                  distance_m,
                  calories,
                  source,
                  intervals,
                  activityType: activityType || "walking",
                  heartRate: heartRate || {},
                  duration: duration || 0,
                  intensity: intensity || "moderate",
                  notes: notes || "",
            });

            await activity.save();
            res.json({ message: "✅ Activity saved successfully", activity });
      } catch (error) {
            res.status(500).json({ error: error.message });
      }
};

export const getUserActivities = async (req, res) => {
      try {
            const data = await Activity.find({
                  userId: req.params.userId,
            }).sort({
                  date: -1,
            });
            res.json(data);
      } catch (error) {
            res.status(500).json({ error: error.message });
      }
};
