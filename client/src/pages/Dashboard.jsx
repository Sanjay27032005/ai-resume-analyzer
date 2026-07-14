import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Upload, FileText, Sparkles, X, Loader2, AlertCircle } from "lucide-react";
import toast from "react-hot-toast";
import api from "../utils/api";

export default function Dashboard() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef();
  const navigate = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    if (f.type !== "application/pdf") return toast.error("Only PDF files are supported");
    if (f.size > 5 * 1024 * 1024) return toast.error("File must be under 5MB");
    setFile(f);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) return toast.error("Please upload your resume");
    if (jobDescription.trim().length < 20) return toast.error("Please enter a job description (min 20 chars)");

    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("resume", file);
      formData.append("jobDescription", jobDescription);

      const { data } = await api.post("/resume/analyze", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Analysis complete!");
      navigate(`/result/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      {/* Hero */}
      <div className="text-center mb-12">

        <h1 className="text-4xl font-bold mb-3">
          Analyze Your Resume
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Upload your resume and paste a job description. Get an instant AI-powered score, keyword match, and actionable feedback.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Upload */}
        <div className="card p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <FileText size={18} className="text-brand-500" />
            Upload Resume
          </h2>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => !file && inputRef.current.click()}
            className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer
              ${dragOver ? "border-brand-500 bg-brand-500/5" : "border-border hover:border-brand-500/50 hover:bg-white/2"}
              ${file ? "cursor-default" : ""}`}
          >
            {file ? (
              <div className="flex items-center justify-between bg-surface rounded-lg px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-brand-500/20 rounded-lg flex items-center justify-center">
                    <FileText size={16} className="text-brand-500" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium truncate max-w-[160px]">{file.name}</p>
                    <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
                <button onClick={(e) => { e.stopPropagation(); setFile(null); }}
                  className="text-gray-500 hover:text-red-400 transition-colors">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <>
                <Upload size={32} className="mx-auto text-gray-500 mb-3" />
                <p className="font-medium text-sm">Drop your PDF here</p>
                <p className="text-xs text-gray-500 mt-1">or click to browse · Max 5MB</p>
              </>
            )}
          </div>
          <input ref={inputRef} type="file" accept=".pdf" className="hidden"
            onChange={(e) => handleFile(e.target.files[0])} />

          <div className="mt-3 flex items-start gap-2 text-xs text-gray-500">
            <AlertCircle size={12} className="mt-0.5 shrink-0" />
            Use a text-based PDF (not a scanned image) for best results.
          </div>
        </div>

        {/* JD Input */}
        <div className="card p-6">
          <h2 className="font-semibold mb-4 flex items-center gap-2">
            <Sparkles size={18} className="text-brand-500" />
            Job Description
          </h2>
          <textarea
            className="input resize-none h-[180px] font-mono text-sm"
            placeholder="Paste the job description here...&#10;&#10;e.g. We are looking for a React developer with 1+ years experience in..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <div className="flex justify-between mt-2 text-xs text-gray-500">
            <span>Minimum 20 characters</span>
            <span className={jobDescription.length > 20 ? "text-green-400" : ""}>{jobDescription.length} chars</span>
          </div>
        </div>
      </div>

      {/* Submit */}
      <div className="mt-8 text-center">
        <button onClick={handleSubmit} disabled={loading || !file || jobDescription.length < 20}
          className="btn-primary inline-flex items-center gap-3 px-10 py-4 text-base">
          {loading ? (
            <><Loader2 size={20} className="animate-spin" /> Analyzing with AI...</>
          ) : (
            <><Sparkles size={20} /> Analyze Resume</>
          )}
        </button>
        {loading && (
          <p className="text-sm text-gray-400 mt-3 animate-pulse">
            This takes 10–20 seconds. OpenAI is reading your resume...
          </p>
        )}
      </div>
    </div>
  );
}
