"use client";

import { useState, useEffect, useRef } from "react";

type Column = "push" | "pivot" | "wind";

interface Card {
  id: string;
  text: string;
  type: "reason" | "risk" | "constraint";
  column: Column;
}

const COLUMN_CONFIG: Record<Column, { label: string; emoji: string; color: string; bg: string; border: string; badge: string }> = {
  push: {
    label: "Push Through",
    emoji: "💪",
    color: "text-green-400",
    bg: "bg-green-900/20",
    border: "border-green-800",
    badge: "bg-green-900/40 text-green-300 border-green-800",
  },
  pivot: {
    label: "Pivot",
    emoji: "🔄",
    color: "text-blue-400",
    bg: "bg-blue-900/20",
    border: "border-blue-800",
    badge: "bg-blue-900/40 text-blue-300 border-blue-800",
  },
  wind: {
    label: "Wind Down",
    emoji: "🌅",
    color: "text-amber-400",
    bg: "bg-amber-900/20",
    border: "border-amber-800",
    badge: "bg-amber-900/40 text-amber-300 border-amber-800",
  },
};

const TYPE_COLORS: Record<string, string> = {
  reason: "bg-gray-700 text-gray-200",
  risk: "bg-rose-900/50 text-rose-300",
  constraint: "bg-purple-900/50 text-purple-300",
};

const STARTER_PROMPTS = [
  { text: "I still believe in the core idea", type: "reason" as const },
  { text: "I have a paying customer who needs this", type: "reason" as const },
  { text: "The market feedback has been positive", type: "reason" as const },
  { text: "I'm running out of personal savings", type: "risk" as const },
  { text: "No new leads in 60+ days", type: "risk" as const },
  { text: "Family pressure to get stable income", type: "constraint" as const },
  { text: "Strong relevant skills in adjacent market", type: "reason" as const },
  { text: "Product-market fit signals are weak", type: "risk" as const },
  { text: "Less than 2 months personal runway", type: "constraint" as const },
  { text: "Mental health is deteriorating", type: "risk" as const },
];

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

export default function DecisionBoard({ onDecision }: { onDecision: (d: string) => void }) {
  const [cards, setCards] = useState<Card[]>([]);
  const [newText, setNewText] = useState("");
  const [newType, setNewType] = useState<"reason" | "risk" | "constraint">("reason");
  const [newColumn, setNewColumn] = useState<Column>("push");
  const [committedDecision, setCommittedDecision] = useState<Column | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Column | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem("pivot_board");
    if (saved) {
      const data = JSON.parse(saved);
      setCards(data.cards || []);
      setCommittedDecision(data.committed || null);
    }
  }, []);

  const saveToStorage = (updatedCards: Card[], committed: Column | null) => {
    localStorage.setItem("pivot_board", JSON.stringify({ cards: updatedCards, committed }));
  };

  const addCard = () => {
    if (!newText.trim()) return;
    const card: Card = {
      id: generateId(),
      text: newText.trim(),
      type: newType,
      column: newColumn,
    };
    const updated = [...cards, card];
    setCards(updated);
    saveToStorage(updated, committedDecision);
    setNewText("");
    inputRef.current?.focus();
  };

  const addPrompt = (prompt: { text: string; type: "reason" | "risk" | "constraint" }) => {
    const card: Card = {
      id: generateId(),
      text: prompt.text,
      type: prompt.type,
      column: newColumn,
    };
    const updated = [...cards, card];
    setCards(updated);
    saveToStorage(updated, committedDecision);
  };

  const removeCard = (id: string) => {
    const updated = cards.filter((c) => c.id !== id);
    setCards(updated);
    saveToStorage(updated, committedDecision);
  };

  const moveCard = (id: string, toColumn: Column) => {
    const updated = cards.map((c) => (c.id === id ? { ...c, column: toColumn } : c));
    setCards(updated);
    saveToStorage(updated, committedDecision);
  };

  const commitDecision = (col: Column) => {
    setCommittedDecision(col);
    saveToStorage(cards, col);
    onDecision(COLUMN_CONFIG[col].label);
  };

  const handleDragStart = (id: string) => setDraggedId(id);
  const handleDragEnd = () => {
    if (draggedId && dragOverCol) {
      moveCard(draggedId, dragOverCol);
    }
    setDraggedId(null);
    setDragOverCol(null);
  };
  const handleDragOver = (e: React.DragEvent, col: Column) => {
    e.preventDefault();
    setDragOverCol(col);
  };

  const columnCounts = (col: Column) => cards.filter((c) => c.column === col).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">Decision Framework Board</h2>
        <p className="text-gray-400 text-sm mt-1">
          Add your reasons, risks, and constraints — then drag them to stress-test each path.
        </p>
      </div>

      {committedDecision && (
        <div className={`rounded-xl p-4 border flex items-center justify-between ${COLUMN_CONFIG[committedDecision].bg} ${COLUMN_CONFIG[committedDecision].border}`}>
          <div className="flex items-center gap-3">
            <span className="text-2xl">{COLUMN_CONFIG[committedDecision].emoji}</span>
            <div>
              <p className="text-white font-semibold text-sm">Committed Path: {COLUMN_CONFIG[committedDecision].label}</p>
              <p className="text-gray-400 text-xs">Use the 90-Day Plan tab to map your next steps.</p>
            </div>
          </div>
          <button
            onClick={() => {
              setCommittedDecision(null);
              saveToStorage(cards, null);
            }}
            className="text-xs text-gray-500 hover:text-gray-300 border border-gray-700 px-2 py-1 rounded"
          >
            Change
          </button>
        </div>
      )}

      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <h3 className="text-sm font-semibold text-gray-300 mb-4">Add a Card</h3>
        <div className="flex flex-col gap-3">
          <input
            ref={inputRef}
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addCard()}
            placeholder="e.g. I have 3 warm leads who need this now..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500"
          />
          <div className="flex gap-3 flex-wrap">
            <div className="flex gap-2">
              {(["reason", "risk", "constraint"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setNewType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-all ${
                    newType === t ? "ring-2 ring-indigo-500 " + TYPE_COLORS[t] : TYPE_COLORS[t] + " opacity-50"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              {(Object.entries(COLUMN_CONFIG) as [Column, typeof COLUMN_CONFIG[Column]][]).map(([col, cfg]) => (
                <button
                  key={col}
                  onClick={() => setNewColumn(col)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    newColumn === col ? cfg.badge + " ring-2 ring-indigo-500" : "bg-gray-800 text-gray-400 border-gray-700"
                  }`}
                >
                  {cfg.emoji} {cfg.label}
                </button>
              ))}
            </div>
            <button
              onClick={addCard}
              disabled={!newText.trim()}
              className="ml-auto px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              + Add Card
            </button>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs text-gray-500 mb-2">Quick prompts:</p>
          <div className="flex flex-wrap gap-2">
            {STARTER_PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => addPrompt(p)}
                className={`px-2.5 py-1 rounded text-xs transition-all border ${
                  TYPE_COLORS[p.type]
                } border-gray-700 hover:opacity-100 opacity-70`}
              >
                + {p.text}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {(Object.entries(COLUMN_CONFIG) as [Column, typeof COLUMN_CONFIG[Column]][]).map(([col, cfg]) => (
          <div
            key={col}
            onDragOver={(e) => handleDragOver(e, col)}
            onDrop={handleDragEnd}
            className={`rounded-xl border-2 transition-all ${
              dragOverCol === col ? cfg.border + " " + cfg.bg : "border-gray-800 bg-gray-900"
            }`}
          >
            <div className={`p-4 border-b border-gray-800 flex items-center justify-between`}>
              <div className="flex items-center gap-2">
                <span className="text-xl">{cfg.emoji}</span>
                <span className={`font-semibold text-sm ${cfg.color}`}>{cfg.label}</span>
              </div>
              <span className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                {columnCounts(col)}
              </span>
            </div>

            <div className="p-3 space-y-2 min-h-40">
              {cards
                .filter((c) => c.column === col)
                .map((card) => (
                  <div
                    key={card.id}
                    draggable
                    onDragStart={() => handleDragStart(card.id)}
                    className={`rounded-lg p-3 text-xs cursor-grab active:cursor-grabbing border border-gray-700 transition-all hover:border-gray-500 ${TYPE_COLORS[card.type]}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="leading-relaxed">{card.text}</span>
                      <button
                        onClick={() => removeCard(card.id)}
                        className="text-gray-600 hover:text-gray-300 shrink-0 transition-all"
                      >
                        ✕
                      </button>
                    </div>
                    <div className="flex gap-1 mt-2">
                      {(Object.keys(COLUMN_CONFIG) as Column[]).filter((c) => c !== col).map((target) => (
                        <button
                          key={target}
                          onClick={() => moveCard(card.id, target)}
                          className={`px-1.5 py-0.5 rounded text-xs border border-gray-700 text-gray-500 hover:text-gray-300 transition-all`}
                        >
                          → {COLUMN_CONFIG[target].emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              {columnCounts(col) === 0 && (
                <div className="text-center text-gray-700 text-xs py-8">
                  Drag cards here or add new ones above
                </div>
              )}
            </div>

            <div className="p-3 border-t border-gray-800">
              <button
                onClick={() => commitDecision(col)}
                className={`w-full py-2 rounded-lg text-xs font-semibold transition-all border ${
                  committedDecision === col
                    ? cfg.badge + " border-current"
                    : "border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300"
                }`}
              >
                {committedDecision === col ? "✓ Committed Path" : "Commit to This Path"}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gray-900 rounded-xl p-4 border border-gray-800">
        <p className="text-xs text-gray-500 text-center">
          <span className="text-gray-400 font-medium">Tip:</span> Drag cards between columns to stress-test each path. A column with more risks than reasons deserves extra scrutiny.
        </p>
      </div>
    </div>
  );
}
