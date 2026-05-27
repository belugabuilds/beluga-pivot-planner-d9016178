"use client";

import { useState, useEffect } from "react";

interface Milestone {
  id: string;
  week: number;
  text: string;
  completed: boolean;
}

interface PlanData {
  decision: string;
  milestones: Milestone[];
  createdAt: string;
}

type DecisionType = "Push Through" | "Pivot" | "Wind Down" | null;

const TEMPLATES: Record<string, { week: number; text: string }[]> = {
  "Push Through": [
    { week: 1, text: "Audit current expenses and cut non-essentials to extend runway" },
    { week: 1, text: "List your 5 highest-probability leads and reach out personally" },
    { week: 2, text: "Define a single metric that will prove or disprove viability in 30 days" },
    { week: 2, text: "Set a hard decision deadline: if X doesn't happen by [date], reassess" },
    { week: 3, text: "Conduct 3 honest customer discovery calls to validate current direction" },
    { week: 3, text: "Identify one thing you've been avoiding that could unlock progress" },
    { week: 4, text: "Review your one metric — are you trending toward the target?" },
    { week: 4, text: "Share your situation with one trusted person (mentor, peer, partner)" },
    { week: 5, text: "Double down on the single channel or tactic showing any traction" },
    { week: 5, text: "Create a simple weekly reporting habit to stay honest with yourself" },
    { week: 6, text: "Evaluate: Is the core hypothesis still intact, or has it changed?" },
    { week: 7, text: "Assess if the original problem-solution fit still holds" },
    { week: 8, text: "Make a go/no-go decision based on the metric you set in week 2" },
    { week: 9, text: "If continuing: write down the 3 non-negotiable conditions for success" },
    { week: 10, text: "Build a simple customer feedback loop into your weekly routine" },
    { week: 11, text: "Identify your biggest bottleneck and focus 80% of time there" },
    { week: 12, text: "Full reassessment: Run the Health Snapshot again and compare" },
    { week: 13, text: "Draft a 30-day sprint plan for the next quarter" },
  ],
  Pivot: [
    { week: 1, text: "Write down exactly what you're pivoting FROM and TO" },
    { week: 1, text: "List the assets you're keeping: skills, relationships, existing code/work" },
    { week: 2, text: "Identify 3 potential customers for the pivoted direction and reach out" },
    { week: 2, text: "Define your riskiest assumption in the new direction" },
    { week: 3, text: "Build the smallest possible test to validate the pivot hypothesis" },
    { week: 3, text: "Set a budget cap for the pivot exploration phase" },
    { week: 4, text: "Run your first test or experiment — no building, just learning" },
    { week: 4, text: "Capture feedback in writing, not just mentally" },
    { week: 5, text: "Assess: is the pivot direction showing early signal?" },
    { week: 5, text: "Identify anyone already serving this new market — study them closely" },
    { week: 6, text: "Get one prospect to commit to a pilot, beta, or letter of intent" },
    { week: 7, text: "Define your new 'beachhead' — smallest viable market to win first" },
    { week: 8, text: "Cut remaining ties to the old direction (time, money, mental energy)" },
    { week: 9, text: "Build a lean offer around the validated pivot direction" },
    { week: 10, text: "Price and package the new offer — even roughly" },
    { week: 11, text: "Make your first outbound attempt to sell the new offer" },
    { week: 12, text: "Debrief: what worked, what didn't, what do you need to learn next?" },
    { week: 13, text: "Run the Health Snapshot again in the context of the new direction" },
  ],
  "Wind Down": [
    { week: 1, text: "List every financial obligation: subscriptions, contracts, debts" },
    { week: 1, text: "Draft a personal financial bridge plan for the next 90 days" },
    { week: 2, text: "Notify any clients or customers with appropriate lead time" },
    { week: 2, text: "Archive all important work, code, and documents you want to keep" },
    { week: 3, text: "Cancel or downgrade all non-essential business subscriptions" },
    { week: 3, text: "Reach out to your network — let people know you're available" },
    { week: 4, text: "Define what 'done' looks like — what's the official end state?" },
    { week: 4, text: "Write down 3 things you genuinely learned from this venture" },
    { week: 5, text: "Handle any outstanding invoices or payments owed" },
    { week: 5, text: "Update your professional profiles to reflect your experience" },
    { week: 6, text: "Have an honest conversation with anyone who depended on this project" },
    { week: 7, text: "Formalize any legal wind-down steps (consult a professional if needed)" },
    { week: 8, text: "Identify your next income source: freelance, job, or new venture" },
    { week: 9, text: "Give yourself deliberate space to decompress before jumping into something new" },
    { week: 10, text: "Revisit what you enjoyed most — use it to guide what comes next" },
    { week: 11, text: "Set a target date for your 'what's next' decision" },
    { week: 12, text: "Write a private retrospective: what would you do differently?" },
    { week: 13, text: "Celebrate what you accomplished — building anything takes courage" },
  ],
};

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

export default function ActionPlan({ decisionMade }: { decisionMade: string | null }) {
  const [plan, setPlan] = useState<PlanData | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [newMilestoneWeek, setNewMilestoneWeek] = useState(1);
  const [newMilestoneText, setNewMilestoneText] = useState("");
  const [activeWeek, setActiveWeek] = useState<number | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("pivot_action_plan");
    if (saved) {
      const data: PlanData = JSON.parse(saved);
      setPlan(data);
    }
  }, []);

  const savePlan = (updated: PlanData) => {
    localStorage.setItem("pivot_action_plan", JSON.stringify(updated));
    setPlan(updated);
  };

  const generatePlan = (decision: string) => {
    const template = TEMPLATES[decision] || TEMPLATES["Push Through"];
    const milestones: Milestone[] = template.map((t) => ({
      id: generateId(),
      week: t.week,
      text: t.text,
      completed: false,
    }));
    const newPlan: PlanData = {
      decision,
      milestones,
      createdAt: new Date().toLocaleDateString(),
    };
    savePlan(newPlan);
    setActiveWeek(1);
  };

  const toggleMilestone = (id: string) => {
    if (!plan) return;
    const updated = {
      ...plan,
      milestones: plan.milestones.map((m) =>
        m.id === id ? { ...m, completed: !m.completed } : m
      ),
    };
    savePlan(updated);
  };

  const startEdit = (m: Milestone) => {
    setEditingId(m.id);
    setEditText(m.text);
  };

  const saveEdit = (id: string) => {
    if (!plan || !editText.trim()) return;
    const updated = {
      ...plan,
      milestones: plan.milestones.map((m) =>
        m.id === id ? { ...m, text: editText.trim() } : m
      ),
    };
    savePlan(updated);
    setEditingId(null);
    setEditText("");
  };

  const deleteMilestone = (id: string) => {
    if (!plan) return;
    const updated = {
      ...plan,
      milestones: plan.milestones.filter((m) => m.id !== id),
    };
    savePlan(updated);
  };

  const addMilestone = () => {
    if (!plan || !newMilestoneText.trim()) return;
    const m: Milestone = {
      id: generateId(),
      week: newMilestoneWeek,
      text: newMilestoneText.trim(),
      completed: false,
    };
    const updated = {
      ...plan,
      milestones: [...plan.milestones, m].sort((a, b) => a.week - b.week),
    };
    savePlan(updated);
    setNewMilestoneText("");
  };

  const resetPlan = () => {
    localStorage.removeItem("pivot_action_plan");
    setPlan(null);
  };

  if (!decisionMade && !plan) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">90-Day Action Plan</h2>
          <p className="text-gray-400 text-sm mt-1">A week-by-week accountability plan tied to your decision.</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-10 border border-gray-800 text-center">
          <div className="text-4xl mb-4">🧭</div>
          <p className="text-gray-300 font-medium mb-2">No decision committed yet</p>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            Head to the Decision Board tab, add your cards, and commit to a path. Your 90-day plan will be generated automatically.
          </p>
        </div>
      </div>
    );
  }

  if (!plan && decisionMade) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-white">90-Day Action Plan</h2>
          <p className="text-gray-400 text-sm mt-1">A week-by-week accountability plan tied to your decision.</p>
        </div>
        <div className="bg-gray-900 rounded-xl p-8 border border-gray-800 text-center">
          <div className="text-4xl mb-4">📋</div>
          <p className="text-gray-200 font-semibold mb-2">Decision: {decisionMade}</p>
          <p className="text-gray-400 text-sm mb-6 max-w-sm mx-auto">
            Ready to generate your 90-day plan with pre-built milestones for your chosen path.
          </p>
          <button
            onClick={() => generatePlan(decisionMade)}
            className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm transition-all shadow-lg shadow-indigo-900/40"
          >
            Generate My 90-Day Plan →
          </button>
        </div>
      </div>
    );
  }

  if (!plan) return null;

  const weeks = [...new Set(plan.milestones.map((m) => m.week))].sort((a, b) => a - b);
  const totalMilestones = plan.milestones.length;
  const completedMilestones = plan.milestones.filter((m) => m.completed).length;
  const progressPct = totalMilestones > 0 ? Math.round((completedMilestones / totalMilestones) * 100) : 0;

  const currentWeek = activeWeek ?? weeks[0];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">90-Day Action Plan</h2>
          <p className="text-gray-400 text-sm mt-1">
            Path: <span className="text-indigo-400 font-medium">{plan.decision}</span> · Started {plan.createdAt}
          </p>
        </div>
        <button
          onClick={resetPlan}
          className="text-sm text-gray-400 hover:text-white border border-gray-700 hover:border-gray-500 px-3 py-1.5 rounded-lg transition-all"
        >
          Reset Plan
        </button>
      </div>

      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-300 font-medium">Overall Progress</span>
          <span className="text-sm font-bold text-white">{completedMilestones}/{totalMilestones} done ({progressPct}%)</span>
        </div>
        <div className="w-full bg-gray-800 rounded-full h-3">
          <div
            className="h-3 rounded-full bg-indigo-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {weeks.map((w) => {
          const weekItems = plan.milestones.filter((m) => m.week === w);
          const weekDone = weekItems.every((m) => m.completed);
          const weekPartial = weekItems.some((m) => m.completed) && !weekDone;
          return (
            <button
              key={w}
              onClick={() => setActiveWeek(w)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                currentWeek === w
                  ? "bg-indigo-600 text-white border-indigo-500"
                  : weekDone
                  ? "bg-green-900/40 text-green-400 border-green-800"
                  : weekPartial
                  ? "bg-amber-900/30 text-amber-400 border-amber-800"
                  : "bg-gray-800 text-gray-400 border-gray-700 hover:border-gray-500"
              }`}
            >
              {weekDone ? "✓ " : ""}Week {w}
            </button>
          );
        })}
      </div>

      <div className="bg-gray-900 rounded-xl border border-gray-800 overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800 flex items-center justify-between">
          <h3 className="font-semibold text-white text-sm">Week {currentWeek} Milestones</h3>
          <span className="text-xs text-gray-500">
            {plan.milestones.filter((m) => m.week === currentWeek && m.completed).length}/
            {plan.milestones.filter((m) => m.week === currentWeek).length} complete
          </span>
        </div>

        <div className="divide-y divide-gray-800">
          {plan.milestones
            .filter((m) => m.week === currentWeek)
            .map((milestone) => (
              <div key={milestone.id} className={`px-5 py-4 transition-all ${milestone.completed ? "opacity-60" : ""}`}>
                {editingId === milestone.id ? (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && saveEdit(milestone.id)}
                      autoFocus
                      className="flex-1 bg-gray-800 border border-indigo-500 rounded-lg px-3 py-1.5 text-sm text-white focus:outline-none"
                    />
                    <button onClick={() => saveEdit(milestone.id)} className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-medium hover:bg-indigo-500 transition-all">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="px-3 py-1.5 bg-gray-800 text-gray-400 rounded-lg text-xs hover:bg-gray-700 transition-all">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => toggleMilestone(milestone.id)}
                      className={`w-5 h-5 rounded border-2 shrink-0 mt-0.5 flex items-center justify-center transition-all ${
                        milestone.completed
                          ? "bg-green-500 border-green-500"
                          : "border-gray-600 hover:border-indigo-400"
                      }`}
                    >
                      {milestone.completed && (
                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>
                    <span className={`text-sm flex-1 ${milestone.completed ? "line-through text-gray-500" : "text-gray-200"}`}>
                      {milestone.text}
                    </span>
                    <div className="flex gap-1 shrink-0">
                      <button
                        onClick={() => startEdit(milestone)}
                        className="text-gray-600 hover:text-gray-300 text-xs px-2 py-1 rounded hover:bg-gray-800 transition-all"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => deleteMilestone(milestone.id)}
                        className="text-gray-600 hover:text-red-400 text-xs px-2 py-1 rounded hover:bg-gray-800 transition-all"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
        </div>

        <div className="px-5 py-4 border-t border-gray-800 bg-gray-900/50">
          <p className="text-xs text-gray-500 mb-3">Add a milestone to Week {currentWeek}:</p>
          <div className="flex gap-2">
            <input
              type="text"
              value={newMilestoneText}
              onChange={(e) => setNewMilestoneText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addMilestone()}
              placeholder="Add a custom milestone..."
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
            />
            <select
              value={newMilestoneWeek}
              onChange={(e) => setNewMilestoneWeek(Number(e.target.value))}
              className="bg-gray-800 border border-gray-700 rounded-lg px-2 py-2 text-sm text-white focus:outline-none"
            >
              {Array.from({ length: 13 }, (_, i) => i + 1).map((w) => (
                <option key={w} value={w}>Wk {w}</option>
              ))}
            </select>
            <button
              onClick={addMilestone}
              disabled={!newMilestoneText.trim()}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              + Add
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <p className="text-xs text-gray-500 text-center">
          <span className="text-gray-400 font-medium">Reminder:</span> This is your private accountability document. Edit milestones freely — the goal is honest progress, not perfection.
        </p>
      </div>
    </div>
  );
}
