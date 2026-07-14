import express from "express";
import { protect } from "../middleware/auth.middleware.js";
import {
  upload,
  analyze,
  getHistory,
  getAnalysisById,
  deleteAnalysis,
} from "../controllers/resume.controller.js";

const router = express.Router();

router.post("/analyze", protect, upload.single("resume"), analyze);
router.get("/history", protect, getHistory);
router.get("/history/:id", protect, getAnalysisById);
router.delete("/history/:id", protect, deleteAnalysis);

export default router;
