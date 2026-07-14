import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    resumeFileName: { type: String, required: true },
    jobDescription: { type: String, required: true },
    result: {
      overallScore: Number,
      atsScore: Number,
      sections: {
        summary: { score: Number, feedback: String, suggestion: String },
        skills: { score: Number, feedback: String, suggestion: String },
        experience: { score: Number, feedback: String, suggestion: String },
        education: { score: Number, feedback: String, suggestion: String },
        formatting: { score: Number, feedback: String, suggestion: String },
      },
      matchedKeywords: [String],
      missingKeywords: [String],
      strengths: [String],
      improvements: [String],
      verdict: String,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Analysis", analysisSchema);
