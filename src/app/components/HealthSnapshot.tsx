"use client";

import { useState, useEffect } from "react";

interface Question {
  id: string;
  category: string;
  text: string;
  lowLabel: string;
  highLabel: string;
}

const QUESTIONS: Question[] = [
  {
    id: "monthly_revenue",
    category: "Finances",
    text: "How would you rate your current monthly revenue relative to your needs?",
    lowLabel: "Far below what I need",
    highLabel: "Covers expenses comfortably",
  },
  {
    id: "runway",
    category: "Finances",
    text: "How long can you personally sustain operations without new income?",
    lowLabel: "Less than 1 month",
    highLabel: "6+ months",
  },
  {
    id: "pipeline",
    category: "Pipeline",
    text: "How strong is your current pipeline of leads or opportunities?",
    lowLabel: "Empty — no prospects",
    highLabel: "Solid pipeline, closing soon",
  },
  {
    id: "conversion",
    category: "Pipeline",
    text: "How well are you converting conversations into paying customers?",
    lowLabel: "Almost nothing converts",
    highLabel: "Strong conversion rate",
  },
  {
    id: "personal_runway",
    category: "Personal Runway",
    text: "How are your personal savings and living expenses holding up?",
    lowLabel: "Critical — nearly depleted",
    highLabel: "Comfortable buffer remaining",
  },
  {
    id: "support",
    category: "Personal Runway",
    text: "Do you have personal/family support to continue pushing?",
    lowLabel: "No — significant pressure to stop",
    highLabel: "Full support to keep going",
  },
  {
    id: "motivation",
    category: "Motivation",
    text: "How motivated are you to keep working on this specific idea?",
    lowLabel: "Burned out, dreading it",
    highLabel: "Still energized and excited",
  },
  {
    id: "belief",
    category: "Motivation",
    text: "How much do you still believe this business can succeed?",
    lowLabel: "Serious doubts",
    highLabel: "Deeply confident",
  },
];

interface SnapshotData {
  scores: Record<string, number>;
  completed: boolean;
  date: string;
}

function getSummary(scores: Record<string, number>): {
  overall: string;
  message: string;
  categoryScores: Record<string, number>;
} {
  const categories: Record<string, string[]> = {
    Finances: ["monthly_revenue", "runway"],
    Pipeline: ["pipeline", "conversion"],
    "Personal Runway": ["personal_runway", "support"],
    Motivation: ["motivation", "belief"],
  };

  const categoryScores: Record<string, number> = {};
  let totalScore = 0;
  let totalCount = 0;

  for (const [cat, ids] of Object.entries(categories)) {
    const catScores = ids.map((id) => scores[id] || 0);
    const avg = catScores.reduce((a, b) => a + b, 0) / catScores.length;
    categoryScores[cat] = Math.round(avg * 10) / 10;
    totalScore += catScores.reduce((a, b) => a + b, 0);
    totalCount += catScores.length;
  }

  const avg = totalScore / totalCount;

  let overall: string;
  let message: string;

  if (avg >= 7) {
    overall = "Holding Strong";
    message =
      "Your business has real strengths across multiple areas. The challenges you're facing may be normal growth friction rather than fundamental problems. Consider doubling down on what's working.";
  } else if (avg >= 4.5) {
    overall = "Strained but Viable";
    message =
      "There are genuine challenges here, but also areas of strength. Your situation calls for honest prioritization — what one or two changes would have the biggest impact? A focused pivot or strategy shift may be warranted.";
  } else if (avg >= 3) {
    overall = "Under Serious Pressure";
    message =
      "Multiple critical areas are under strain simultaneously. This is a moment that demands clear-eyed decision-making, not hope or busyness. Review each area carefully and consider whether a pivot or wind-down is the more honest path forward.";
  } else {
    overall = "Critical — Action Required";
    message =
      "The data suggests your current path is unsustainable across nearly all dimensions. This is not a judgment — it's information. A structured decision about pivoting or winding down may protect your personal wellbeing and future opportunities.";
  }

  return { overall, message, categoryScores };
}

const categoryColors: Record<string, string> = {
  Finances: "text-emerald-400",
  Pipeline: "text-blue-400",
  "Personal Runway": "text-amber-400",
  Motivation: "text-purple-400",
};

const categoryBg: Record<string, string> = {
  Finances: "bg-emerald-500",
  Pipeline: "bg-blue-500",
  "Personal Runway": "bg-amber-500",
  Motivation: "bg-purple-500",
};

export default function HealthSnapshot({ onComplete }: { onComplete: () => void }) {
  const [scores, setScores] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [history, setHistory] = useState<SnapshotData[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem("pivot_snapshot");
    if (saved) {
      const data: SnapshotData = JSON.parse(saved);
      setScores(data.scores || {});
      setSubmitted(data.completed || false);
    }
    const hist = localStorage.getItem("pivot_snapshot_history");
    if (hist) setHistory(JSON.parse(hist));
  }, []);

  const handleScore = (id: string, val: number) => {
    setScores((prev) => ({ ...prev, [id]: val }));
  };

  const handleSubmit = () => {
    const data: SnapshotData = {
      scores,
      completed: true,
      date: new Date().toLocaleDateString(),
    };
    localStorage.setItem("pivot_snapshot", JSON.stringify(data));
    const newHistory = [data, ...history].slice(0, 5);
    localStorage.setItem("pivot_snapshot_history", JSON.stringify(newHistory));
    setHistory(newHistory);
    setSubmitted(true);
    onComplete();
  };

  const handleReset = () => {
    setScores({});
    setSubmitted(false);
    localStorage.removeItem("pivot_snapshot");
  };

  const allAnswered = QUESTIONS.every((q) => scores[q.id] !== undefined);
  const summary = submitted ? getSummary(scores) : null;

  const grouped = QUESTIONS.reduce((acc, q) => {
    if (!acc[q.category]) acc[q.category] = [];
    acc[q.category].push(q);
    return acc;
  }, {} as Record<string, Question[]>);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">Business Health Snapshot</h2>
          <p className="text-gray-400 text-sm mt-1">
            Rate each area honestly. This is private — only you will see it.
          </p>
        </div>
        {submitted && (
          <button
            onClick={handleReset}
            className="text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-all"
          >
            Reassess
          </button>
        )}
      </div>

      {!submitted ? (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, questions]) => (
            <div key={category} className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <h3 className={`text-sm font-semibold uppercase tracking-wider mb-5 ${categoryColors[category]}`}>
                {category}
              </h3>
              <div className="space-y-6">
                {questions.map((q) => (
                  <div key={q.id}>
                    <p className="text-gray-200 text-sm font-medium mb-3">{q.text}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 w-28 text-right shrink-0">{q.lowLabel}</span>
                      <div className="flex gap-1.5 flex-1 justify-center">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((val) => (
                          <button
                            key={val}
                            onClick={() => handleScore(q.id, val)}
                            className={`w-8 h-8 rounded-md text-xs font-bold transition-all ${
                              scores[q.id] === val
                                ? "bg-indigo-500 text-white shadow-lg"
                                : scores[q.id] && scores[q.id] > val
                                ? "bg-indigo-900/60 text-indigo-300"
                                : "bg-gray-800 text-gray-500 hover:bg-gray-700 hover:text-gray-300"
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                      <span className="text-xs text-gray-500 w-28 shrink-0">{q.highLabel}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className={`w-full py-3 rounded-xl font-semibold text-sm transition-all ${
              allAnswered
                ? "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-900/40"
                : "bg-gray-800 text-gray-600 cursor-not-allowed"
            }`}
          >
            {allAnswered ? "Generate My Health Summary →" : `Answer all questions to continue (${Object.keys(scores).length}/${QUESTIONS.length})`}
          </button>
        </div>
      ) : (
        summary && (
          <div className="space-y-6">
            <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
              <div className="flex items-center gap-3 mb-4">
                <div
                  className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    summary.overall === "Holding Strong"
                      ? "bg-green-900/50 text-green-300 border border-green-800"
                      : summary.overall === "Strained but Viable"
                      ? "bg-amber-900/50 text-amber-300 border border-amber-800"
                      : summary.overall === "Under Serious Pressure"
                      ? "bg-orange-900/50 text-orange-300 border border-orange-800"
                      : "bg-red-900/50 text-red-300 border border-red-800"
                  }`}
                >
                  {summary.overall}
                </div>
                <span className="text-gray-500 text-xs">as of today</span>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">{summary.message}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {Object.entries(summary.categoryScores).map(([cat, score]) => (
                <div key={cat} className="bg-gray-900 rounded-xl p-5 border border-gray-800">
                  <div className="flex justify-between items-center mb-3">
                    <span className={`text-xs font-semibold uppercase tracking-wider ${categoryColors[cat]}`}>
                      {cat}
                    </span>
                    <span className="text-white font-bold text-lg">{score}<span className="text-gray-600 text-sm">/10</span></span>
                  </div>
                  <div className="w-full bg-gray-800 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all ${categoryBg[cat]}`}
                      style={{ width: `${(score / 10) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {history.length > 1 && (
              <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
                <h3 className="text-sm font-semibold text-gray-300 mb-4">Assessment History</h3>
                <div className="space-y-2">
                  {history.slice(0, 5).map((h, i) => {
                    const s = getSummary(h.scores);
                    return (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-gray-800 last:border-0">
                        <span className="text-gray-400 text-sm">{h.date}</span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                          s.overall === "Holding Strong" ? "bg-green-900/40 text-green-400" :
                          s.overall === "Strained but Viable" ? "bg-amber-900/40 text-amber-400" :
                          s.overall === "Under Serious Pressure" ? "bg-orange-900/40 text-orange-400" :
                          "bg-red-900/40 text-red-400"
                        }`}>{s.overall}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )
      )}
    </div>
  );
}
