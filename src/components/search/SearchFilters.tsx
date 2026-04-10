"use client";

import { Filter } from "lucide-react";

interface SearchFiltersProps {
  timespan: string;
  onTimespanChange: (ts: string) => void;
  sortBy: string;
  onSortChange: (s: string) => void;
  lang: string;
  onLangChange: (l: string) => void;
}

const timespanOpts = [
  { value: "24h", label: "24h" },
  { value: "3d", label: "3 Days" },
  { value: "1w", label: "1 Week" },
  { value: "2w", label: "2 Weeks" },
  { value: "3m", label: "3 Months" },
];

const sortOpts = [
  { value: "DateDesc", label: "Newest" },
  { value: "DateAsc", label: "Oldest" },
  { value: "ToneDesc", label: "Most Positive" },
  { value: "ToneAsc", label: "Most Negative" },
  { value: "HybridRel", label: "Relevance" },
];

const langOpts = [
  { value: "", label: "All Languages" },
  { value: "english", label: "English" },
  { value: "french", label: "French" },
  { value: "spanish", label: "Spanish" },
  { value: "german", label: "German" },
  { value: "arabic", label: "Arabic" },
  { value: "chinese", label: "Chinese" },
  { value: "russian", label: "Russian" },
  { value: "japanese", label: "Japanese" },
  { value: "portuguese", label: "Portuguese" },
];

export default function SearchFilters({
  timespan,
  onTimespanChange,
  sortBy,
  onSortChange,
  lang,
  onLangChange,
}: SearchFiltersProps) {
  return (
    <div className="glass-strong rounded-xl p-4 space-y-4">
      <div className="flex items-center gap-2 text-xs font-medium">
        <Filter className="w-3.5 h-3.5 text-muted-foreground" />
        <span>Filters</span>
      </div>

      {/* Timespan */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5 block">
          Time Range
        </label>
        <div className="flex flex-wrap gap-1">
          {timespanOpts.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onTimespanChange(opt.value)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-medium transition-all ${
                timespan === opt.value
                  ? "bg-accent/20 text-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Sort */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5 block">
          Sort By
        </label>
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value)}
          className="w-full bg-background/50 border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          {sortOpts.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Language */}
      <div>
        <label className="text-[10px] uppercase tracking-widest text-muted-foreground mb-1.5 block">
          Language
        </label>
        <select
          value={lang}
          onChange={(e) => onLangChange(e.target.value)}
          className="w-full bg-background/50 border border-border rounded-lg px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          {langOpts.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
