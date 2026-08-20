import { Router } from "express";
import { generateLesson, generateQuiz, tutorChat } from "../services/learn";

const router = Router();

router.post("/lesson", async (req, res, next) => {
  try {
    const { topic, subject, classLevel, age, language } = req.body;
    if (!topic || !subject || !classLevel) {
      return res.status(400).json({
        success: false,
        error: "topic, subject, and classLevel are required",
      });
    }
    const data = await generateLesson({ topic, subject, classLevel, age, language });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/quiz", async (req, res, next) => {
  try {
    const { topic, classLevel, count, difficulty } = req.body;
    if (!topic || !classLevel) {
      return res.status(400).json({ success: false, error: "topic and classLevel required" });
    }
    const data = await generateQuiz({ topic, classLevel, count, difficulty });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

router.post("/tutor", async (req, res, next) => {
  try {
    const { message, age, subject, history } = req.body;
    if (!message) {
      return res.status(400).json({ success: false, error: "message required" });
    }
    const data = await tutorChat({ message, age, subject, history });
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
});

export default router;
