"use client";

import { useState, useEffect } from "react";
import HealthSnapshot from "./components/HealthSnapshot";
import DecisionBoard from "./components/DecisionBoard";
import ActionPlan from "./components/ActionPlan";

export type Tab = "snapshot" | "decision" | "action";

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("snapshot");
  const [snapshotComplete, setSnapshotComplete] = useState(false);
  const [decisionMade, setDecisionMade] = useState<string | null>(null);

  useEffect(() => {
    const snap = localStorage.getItem("pivot_snapshot");
    if (snap) {
      const parsed = JSON.parse(snap);
      if (parsed.completed) setSnapshotComplete(true);
    }
    const decision = localStorage.getItem("pivot_decision");
    if (decision) setDecisionMade(decision);
  }, []);

  const tabs: { id: Tab; label: string; emoji: string }[] = [
    { id: "snapshot", label: "Health Snapshot", emoji: "📊" },
    { id: "decision", label: "Decision Board", emoji: "🧭" },
    { id: "action", label: "90-Day Plan", emoji: "📋" },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 bg-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-5">
          <div className="flex items-center gap-3 mb-1">
            <span className="text-2xl">🔄</span>
            <h1 className="text-2xl font-bold text-white tracking-tight">Pivot Planner</h1>
          </div>
          <p className="text-gray-400 text-sm ml-10">Your private workspace to assess, decide, and act.</p>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        <nav className="flex gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/40"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200"
              }`}
            >
              <span>{tab.emoji}</span>
              <span>{tab.label}</span>
              {tab.id === "snapshot" && snapshotComplete && (
                <span className="w-2 h-2 rounded-full bg-green-400"></span>
              )}
              {tab.id === "decision" && decisionMade && (
                <span className="w-2 h-2 rounded-full bg-green-400"></span>
              )}
            </button>
          ))}
        </nav>

        {activeTab === "snapshot" && (
          <HealthSnapshot
            onComplete={() => {
              setSnapshotComplete(true);
            }}
          />
        )}
        {activeTab === "decision" && (
          <DecisionBoard
            onDecision={(d) => {
              setDecisionMade(d);
              localStorage.setItem("pivot_decision", d);
            }}
          />
        )}
        {activeTab === "action" && <ActionPlan decisionMade={decisionMade} />}
      </div>
    </div>
  );
}
