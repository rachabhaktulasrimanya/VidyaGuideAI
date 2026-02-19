import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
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
app.use("/uploads", express.static("uploads"));

/* ============================= */
/* MONGODB CONNECTION */
/* ============================= */

mongoose.connect(
  "mongodb+srv://admin:admin123@cluster0.hcfd2zk.mongodb.net/vidyaguide?retryWrites=true&w=majority"
);

mongoose.connection.on("connected", () => {
  console.log("MongoDB Connected ✅");
});

/* ============================= */
/* USER MODEL */
/* ============================= */

const userSchema = new mongoose.Schema({
  email: { type: String, unique: true },
  password: String,
  profilePic:String
});

const User = mongoose.model("User", userSchema);
/* ============================= */
/* AUTH MIDDLEWARE */
/* ============================= */

const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) {
    return res.status(401).json({ message: "Access Denied" });
  }

  try {
    const verified = jwt.verify(token, "secretkey123");
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ message: "Invalid Token" });
  }
};

/* ============================= */
/* REGISTER ROUTE */
/* ============================= */

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      email,
      password: hashedPassword,
    });

    await newUser.save();

    res.json({ message: "User Registered Successfully ✅" });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Registration Failed ❌" });
  }
});

/* ============================= */
/* LOGIN ROUTE */
/* ============================= */

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid Password" });
    }

    const token = jwt.sign(
      { id: user._id },
      "secretkey123",
      { expiresIn: "1d" }
    );

    res.json({
      message: "Login Successful ✅",
      token,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Login Failed ❌" });
  }
});

/* ============================= */
/* FILE UPLOAD + GROQ SETUP */
/* ============================= */

const upload = multer({ dest: "uploads/" });

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/* ============================= */
/* HOME ROUTE */
/* ============================= */

app.get("/", (req, res) => {
  res.send("VidyaGuide AI Backend Running 🚀");
});

/* ============================= */
/* RESUME ANALYSIS */
/* ============================= */

app.post("/analyze", upload.single("resume"), async (req, res) => {
  try {
    const dataBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdf(dataBuffer);
    const resumeText = pdfData.text;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: "You are a professional resume mentor." },
        {
          role: "user",
          content: `
Analyze this resume and respond ONLY in this format:

1. Overall Summary (2–3 lines)
2. Strengths (3 bullet points)
3. Improvements (3 bullet points)

Resume:
${resumeText}
`,
        },
      ],
    });

    fs.unlinkSync(req.file.path);

    res.json({
      result: completion.choices[0].message.content,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Resume Analysis Failed ❌" });
  }
});

/* ============================= */
/* CAREER RECOMMENDATION */
/* ============================= */

app.post("/career", async (req, res) => {
  try {
    const { interests } = req.body;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{
        role: "user",
        content: `Suggest 3 career options for someone interested in: ${interests}`
      }],
    });

    res.json({
      result: completion.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Career route error ❌" });
  }
});

/* ============================= */
/* SKILL GAP ANALYSIS */
/* ============================= */

app.post("/skill-gap", async (req, res) => {
  try {
    const { job, skills } = req.body;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{
        role: "user",
        content: `Target job: ${job}. Current skills: ${skills}. List missing skills.`
      }],
    });

    res.json({
      result: completion.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Skill gap route error ❌" });
  }
});

/* ============================= */
/* INTERVIEW QUESTIONS */
/* ============================= */

app.post("/interview", async (req, res) => {
  try {
    const { role } = req.body;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [{
        role: "user",
        content: `Give 5 interview questions for the role: ${role}`
      }],
    });

    res.json({
      result: completion.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Interview route error ❌" });
  }
});



/* ============================= */
/* SERVER */
/* ============================= */
/* ============================= */
/* PROFILE ROUTE */
/* ============================= */
app.get("/profile", authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    res.json({
      email: user.email,
      profilePic: user.profilePic,
      message: "Welcome to your dashboard 🚀"
    });

  } catch (error) {
    res.status(500).json({ message: "Profile fetch failed" });
  }
});

/* ============================= */
/* PROFILE PICTURE UPLOAD */
/* ============================= */

app.post("/upload-profile", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const imagePath = req.file.path;

    await User.findByIdAndUpdate(req.user.id, {
      profilePic: imagePath
    });

    res.json({ message: "Profile picture uploaded ✅" });

  } catch (error) {
    res.status(500).json({ message: "Upload failed ❌" });
  }
});

app.listen(5002, () => {
  console.log("Server running on port 5002 🚀");
});