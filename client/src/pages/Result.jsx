import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  CheckCircle2, XCircle, TrendingUp, AlertTriangle,
  ChevronDown, ChevronUp, ArrowLeft, Loader2
} from "lucide-react";
import api from "../utils/api";
import ScoreRing from "../components/ScoreRing";
import toast from "react-hot-toast";

const SECTION_LABELS = {
  summary: "Summary",
  skills: "Skills",
  experience: "Experience",
  education: "Education",
  formatting: "Formatting",
};

function SectionCard({ name, data }) {
  const [open, setOpen] = useState(false);
  const getColor = (s) => s >= 80 ? "text-green-400" : s >= 60 ? "text-yellow-400" : "text-red-400";
  const getBg = (s) => s >= 80 ? "bg-green-400" : s >= 60 ? "bg-yellow-400" : "bg-red-400";

  return (
    <div className="card overflow-hidden">
      <button className="w-full flex items-center justify-between p-4 hover:bg-white/2 transition-colors"
        onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-surface rounded-lg flex items-center justify-center">
            <span className={`text-sm font-bold font-mono ${getColor(data.score)}`}>{data.score}</span>
          </div>
          <span className="font-medium">{SECTION_LABELS[name]}</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-24 h-1.5 bg-border rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${getBg(data.score)} transition-all`}
              style={{ width: `${data.score}%` }} />
          </div>
          {open ? <ChevronUp size={16} className="text-gray-500" /> : <ChevronDown size={16} className="text-gray-500" />}
        </div>
      </button>
      {open && (
        <div className="px-4 pb-4 pt-0 space-y-3 border-t border-border">
          <div className="pt-3">
            <p className="text-sm text-gray-300">{data.feedback}</p>
          </div>
          {data.suggestion && (
            <div className="bg-brand-500/10 border border-brand-500/20 rounded-lg p-3">
              <p className="text-xs text-brand-500 font-medium mb-1">💡 Suggestion</p>
              <p className="text-sm text-gray-300">{data.suggestion}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Result() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/resume/history/${id}`)
      .then((res) => setData(res.data))
      .catch(() => { toast.error("Analysis not found"); navigate("/history"); })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <Loader2 size={32} className="animate-spin text-brand-500" />
    </div>
  );

  if (!data) return null;
  const r = data.result;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <button onClick={() => navigate("/dashboard")}
        className="btn-ghost flex items-center gap-2 text-sm mb-8 -ml-2">
        <ArrowLeft size={16} /> Back to Analyzer
      </button>

      {/* Header */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="flex gap-8">
            <ScoreRing score={r.overallScore} label="Overall Score" size="lg" />
            <ScoreRing score={r.atsScore} label="ATS Score" size="lg" />
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-bold mb-2">Analysis Complete</h1>
            <p className="text-gray-400">{r.verdict}</p>
            <p className="text-xs text-gray-500 mt-2">
              {new Date(data.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
              {" · "}{data.resumeFileName}
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {/* Strengths */}
        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <CheckCircle2 size={18} className="text-green-400" /> Strengths
          </h2>
          <ul className="space-y-2">
            {r.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-green-400 mt-0.5">✓</span> {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Improvements */}
        <div className="card p-5">
          <h2 className="font-semibold flex items-center gap-2 mb-4">
            <TrendingUp size={18} className="text-yellow-400" /> Improvements
          </h2>
          <ul className="space-y-2">
            {r.improvements.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <span className="text-yellow-400 mt-0.5">→</span> {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Keywords */}
      <div className="card p-5 mb-6">
        <h2 className="font-semibold mb-4">Keyword Match</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-green-400 font-medium mb-2 flex items-center gap-1">
              <CheckCircle2 size={12} /> Matched Keywords ({r.matchedKeywords.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {r.matchedKeywords.map((k, i) => (
                <span key={i} className="bg-green-400/10 text-green-400 border border-green-400/20 text-xs px-2.5 py-1 rounded-full">
                  {k}
                </span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs text-red-400 font-medium mb-2 flex items-center gap-1">
              <XCircle size={12} /> Missing Keywords ({r.missingKeywords.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {r.missingKeywords.map((k, i) => (
                <span key={i} className="bg-red-400/10 text-red-400 border border-red-400/20 text-xs px-2.5 py-1 rounded-full">
                  {k}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section Breakdown */}
      <h2 className="font-semibold mb-3 flex items-center gap-2">
        <AlertTriangle size={18} className="text-brand-500" /> Section Breakdown
      </h2>
      <div className="space-y-3">
        {Object.entries(r.sections).map(([key, val]) => (
          <SectionCard key={key} name={key} data={val} />
        ))}
      </div>
    </div>
  );
}
