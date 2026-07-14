import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FileText, Trash2, Eye, Loader2, Clock, Inbox } from "lucide-react";
import api from "../utils/api";
import toast from "react-hot-toast";

export default function History() {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/resume/history")
      .then((res) => setAnalyses(res.data))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await api.delete(`/resume/history/${id}`);
      setAnalyses((prev) => prev.filter((a) => a._id !== id));
      toast.success("Deleted");
    } catch {
      toast.error("Failed to delete");
    }
  };

  const getScoreColor = (s) =>
    s >= 80 ? "text-green-400 bg-green-400/10" :
    s >= 60 ? "text-yellow-400 bg-yellow-400/10" :
    "text-red-400 bg-red-400/10";

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 size={32} className="animate-spin text-brand-500" />
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Analysis History</h1>
          <p className="text-gray-400 text-sm mt-1">{analyses.length} resume{analyses.length !== 1 ? "s" : ""} analyzed</p>
        </div>
        <button onClick={() => navigate("/dashboard")} className="btn-primary">
          + New Analysis
        </button>
      </div>

      {analyses.length === 0 ? (
        <div className="card p-16 text-center">
          <Inbox size={40} className="mx-auto text-gray-600 mb-4" />
          <p className="text-gray-400 font-medium">No analyses yet</p>
          <p className="text-sm text-gray-600 mt-1">Upload your resume to get started</p>
          <button onClick={() => navigate("/dashboard")} className="btn-primary mt-6 mx-auto">
            Analyze Resume
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {analyses.map((a) => (
            <div key={a._id}
              onClick={() => navigate(`/result/${a._id}`)}
              className="card p-4 flex items-center gap-4 cursor-pointer hover:border-brand-500/40 transition-all group">
              <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center shrink-0">
                <FileText size={18} className="text-brand-500" />
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{a.resumeFileName}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <Clock size={11} className="text-gray-500" />
                  <span className="text-xs text-gray-500">
                    {new Date(a.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
              </div>

              <div className={`px-3 py-1.5 rounded-lg text-sm font-bold font-mono ${getScoreColor(a.result.overallScore)}`}>
                {a.result.overallScore}/100
              </div>

              <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="btn-ghost p-2" onClick={(e) => { e.stopPropagation(); navigate(`/result/${a._id}`); }}>
                  <Eye size={16} />
                </button>
                <button className="btn-ghost p-2 hover:text-red-400"
                  onClick={(e) => handleDelete(a._id, e)}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
