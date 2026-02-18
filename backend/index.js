import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import multer from "multer";
import Groq from "groq-sdk";
import fs from "fs";
import pdf from "pdf-parse";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const upload = multer({ dest: "uploads/" });

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// Home route
app.get("/", (req, res) => {
  res.send("VidyaGuide AI Backend Running 🚀");
});


// =============================
// RESUME ANALYSIS
// =============================
app.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);
    const resumeText = pdfData.text;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content: "You are a professional resume mentor."
        },
        {
          role: "user",
          content: `
Analyze this resume and respond ONLY in this format:

1. Overall Summary (2–3 lines)
2. Strengths (3 bullet points)
3. Improvements (3 bullet points)

Keep it short and professional.

Resume:
${resumeText}
`
        }
      ],
    });

    fs.unlinkSync(req.file.path);

    res.json({
      result: completion.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Analysis failed" });
  }
});


// =============================
// CAREER RECOMMENDATION
// =============================
app.post("/career", async (req, res) => {
  const { interests } = req.body;

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{
      role: "user",
      content: `Suggest 3 careers for interests: ${interests}`
    }],
  });

  res.json({ result: completion.choices[0].message.content });
});


// =============================
// SKILL GAP
// =============================
app.post("/skill-gap", async (req, res) => {
  const { job, skills } = req.body;

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{
      role: "user",
      content: `Job: ${job}. Skills: ${skills}. List missing skills.`
    }],
  });

  res.json({ result: completion.choices[0].message.content });
});


// =============================
// INTERVIEW QUESTIONS
// =============================
app.post("/interview", async (req, res) => {
  const { role } = req.body;

  const completion = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [{
      role: "user",
      content: `Give 5 interview questions for ${role}`
    }],
  });

  res.json({ result: completion.choices[0].message.content });
});


app.listen(5000, () => {
  console.log("Server running on port 5000");
});
