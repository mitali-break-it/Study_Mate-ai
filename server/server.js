const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
const { GoogleGenAI } = require("@google/genai");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "..")));

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

app.post("/generate-plan", async (req, res) => {
    try {
        console.log("REQUEST RECEIVED");

        const { subject, topics, examDate, hours, level } = req.body;

        // Calculate days remaining until exam
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const exam = new Date(examDate);
        exam.setHours(0, 0, 0, 0);

        const daysRemaining = Math.ceil(
            (exam - today) / (1000 * 60 * 60 * 24)
        );

        console.log("Days remaining:", daysRemaining);

        if (daysRemaining < 0) {
            return res.status(400).json({
                error: "The exam date has already passed."
            });
        }

        const prompt = `
You are StudyMate AI, an intelligent exam study planner.

Create a study plan for this student.

STUDENT INFORMATION:
- Subject: ${subject}
- Topics: ${topics}
- Exam date: ${examDate}
- Days remaining until exam: ${daysRemaining}
- Available study hours per day: ${hours}
- Current level: ${level}

STRICT DEADLINE RULES:
- The student has EXACTLY ${daysRemaining} day(s) available.
- NEVER create more than ${daysRemaining} day(s).
- NEVER create a plan after the exam date.
- If days remaining = 1, create ONLY ONE emergency revision day.
- If days remaining = 2, create ONLY TWO days.
- If days remaining = 3, create ONLY THREE days.
- Use the available study hours realistically.
- Prioritize difficult and high-weight topics first.
- Reserve time for practice questions and final revision.
- Do not invent additional days.

FORMAT:

# StudyMate Exam Plan

## 🎯 Priority Topics
List the most important topics in order.

## 📅 Study Schedule
Create exactly ${daysRemaining} day(s).

For each day include:
- ⏰ Time
- 📚 Topic
- 📝 What to study
- ✏️ Practice/revision

## 🔥 Final Revision
List the most important things to revise before the exam.

## 💡 Exam Tips
Give short, practical exam tips.

IMPORTANT:
The exam date is a HARD DEADLINE.
The plan MUST contain exactly ${daysRemaining} day(s).
`;

        const response = await ai.models.generateContent({
            model: "gemini-3.6-flash",
            contents: prompt
        });

        console.log("GEMINI RESPONSE RECEIVED");

        res.json({
            plan: response.text
        });

    } catch (error) {
        console.error("ERROR:", error.message);

        res.status(500).json({
            error: error.message
        });
    }
});
app.listen(PORT, () => {
    console.log(`StudyMate running at http://localhost:${PORT}`);
});
