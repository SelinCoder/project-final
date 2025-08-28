import express from "express";
import Activity from "../models/Activity.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

/** GET /api/activities  (publik) — lista kommande först */
router.get("/", async (req, res) => {
  try {
    const activities = await Activity.find({})
      .populate("createdBy", "username")
      .populate("participants", "username")
      .sort({ date: 1 }); // närmast i tiden först
    res.json({ activities });
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch activities", error: err.message });
  }
});

/** POST /api/activities (skyddad) — skapa ny */
router.post("/", authRequired, async (req, res) => {
  try {
    const { title, description, date, location, minAge, maxAge } = req.body;
    if (!title || !date || !location || minAge == null || maxAge == null) {
      return res.status(400).json({ message: "title, date, location, minAge, maxAge are required" });
    }

    const activity = await Activity.create({
      title,
      description: description || "",
      date, // förvänta ISO-sträng från frontend
      location,
      minAge: Number(minAge),
      maxAge: Number(maxAge),
      createdBy: req.user.id,
      participants: [req.user.id], // skaparen går med automatiskt
    });

    res.status(201).json({ message: "Activity created", activity });
  } catch (err) {
    res.status(500).json({ message: "Failed to create activity", error: err.message });
  }
});

/** POST /api/activities/:id/join (skyddad) — gå med */
router.post("/:id/join", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const uid = req.user.id;

    const activity = await Activity.findById(id);
    if (!activity) return res.status(404).json({ message: "Activity not found" });

    if (!activity.participants.some(p => p.toString() === uid)) {
      activity.participants.push(uid);
      await activity.save();
    }

    await activity.populate("createdBy", "username");
    await activity.populate("participants", "username");

    res.json({ message: "Joined", activity });
  } catch (err) {
    res.status(500).json({ message: "Failed to join", error: err.message });
  }
});

/** POST /api/activities/:id/leave (skyddad) — lämna */
router.post("/:id/leave", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const uid = req.user.id;

    const activity = await Activity.findById(id);
    if (!activity) return res.status(404).json({ message: "Activity not found" });

    activity.participants = activity.participants.filter(p => p.toString() !== uid);
    await activity.save();

    await activity.populate("createdBy", "username");
    await activity.populate("participants", "username");

    res.json({ message: "Left", activity });
  } catch (err) {
    res.status(500).json({ message: "Failed to leave", error: err.message });
  }
});

export default router;
