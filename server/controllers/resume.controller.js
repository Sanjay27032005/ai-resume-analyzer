import fs from "fs";
import path from "path";
import multer from "multer";
import { extractTextFromPDF } from "../utils/pdfParser.js";
import { analyzeResume } from "../utils/openai.js";
import Analysis from "../models/Analysis.model.js";

// Multer setup — save to local temp directory
const uploadDir = path.join(process.cwd(), "temp");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});

export const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf") cb(null, true);
    else cb(new Error("Only PDF files are allowed"), false);
  },
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// POST /api/resume/analyze
export const analyze = async (req, res) => {
  if (!req.file) return res.status(400).json({ message: "PDF file is required" });

  const { jobDescription } = req.body;
  if (!jobDescription || jobDescription.trim().length < 20) {
    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(400).json({ message: "Please provide a valid job description" });
  }

  let resumeText;
  try {
    // Extract text from PDF
    resumeText = await extractTextFromPDF(req.file.path);
  } catch (error) {
    console.error("PDF parsing error:", error);
    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    return res.status(400).json({ message: "Could not extract text from PDF. Please use a text-based PDF." });
  } finally {
    // Cleanup temp file
    if (fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
  }

  if (!resumeText || resumeText.trim().length < 50)
    return res.status(400).json({ message: "Could not extract text from PDF. Please use a text-based PDF." });

  // AI Analysis
  const result = await analyzeResume(resumeText, jobDescription);

  // Save to DB
  const analysis = await Analysis.create({
    user: req.user._id,
    resumeFileName: req.file.originalname,
    jobDescription,
    result,
  });

  res.status(201).json(analysis);
};

// GET /api/resume/history
export const getHistory = async (req, res) => {
  const analyses = await Analysis.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .select("-jobDescription");
  res.json(analyses);
};

// GET /api/resume/history/:id
export const getAnalysisById = async (req, res) => {
  const analysis = await Analysis.findOne({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!analysis) return res.status(404).json({ message: "Analysis not found" });
  res.json(analysis);
};

// DELETE /api/resume/history/:id
export const deleteAnalysis = async (req, res) => {
  const analysis = await Analysis.findOneAndDelete({
    _id: req.params.id,
    user: req.user._id,
  });
  if (!analysis) return res.status(404).json({ message: "Analysis not found" });
  res.json({ message: "Deleted successfully" });
};
