"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, Clock } from "lucide-react";
import VolumeTimeline from "@/components/charts/VolumeTimeline";
import ToneTrend from "@/components/charts/ToneTrend";
import SourceCountryChart from "@/components/charts/SourceCountryChart";
import ToneHistogram from "@/components/charts/ToneHistogram";
import { Spinner } from "@/components/ui/loading";

interface TimelinePoint {
  date: string;
  value: number;
}

interface CountryData {
  country: string;
  count: number;
}

interface ToneBin {
  bin: number;
  count: number;
}

const timespanOptions = [
  { value: "24h", label: "24h" },
  { value: "3d", label: "3 Days" },
  { value: "1w", label: "1 Week" },
  { value: "2w", label: "2 Weeks" },
  { value: "1m", label: "1 Month" },
  { value: "3m", label: "3 Months" },
];

function formatTimelineDate(dateStr: string): string {
  if (!dateStr) return "";
  if (/^\d{14}Z?$/.test(dateStr.replace("Z", ""))) {
    const s = dateStr.replace("Z", "");
    return `${s.slice(4, 6)}/${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}`;
  }
  if (/^\d{4}-\d{2}-\d{2}/.test(dateStr)) {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
    } catch { /* fall through */ }
  }
  return dateStr.slice(0, 12);
}

function parseTimelineData(raw: unknown): TimelinePoint[] {
  if (!raw || typeof raw !== "object") return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const obj = raw as any;

  if (obj.timeline && Array.isArray(obj.timeline)) {
    const first = obj.timeline[0];
    if (!first) return [];

    const dataArr = first.data || first.series;
    if (Array.isArray(dataArr)) {
      return dataArr
        .filter((p: { date?: string; value?: unknown }) => p.date)
        .map((p: { date: string; value: unknown }) => ({
          date: formatTimelineDate(p.date),
          value: typeof p.value === "number" ? p.value : Number(p.value) || 0,
        }));
    }
  }

  return [];
}

function parseToneData(raw: unknown): ToneBin[] {
  if (!raw || typeof raw !== "object") return [];

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const obj = raw as any;

  if (obj.tonechart && Array.isArray(obj.tonechart)) {
    return obj.tonechart.map((item: { bin?: number; count?: number }) => ({
      bin: item.bin ?? 0,
      count: item.count ?? 0,
    }));
  }

  if (Array.isArray(raw)) {
    return (raw as { bin?: number; count?: number }[]).map((item) => ({
      bin: item.bin ?? 0,
      count: item.count ?? 0,
    }));
  }

  return [];
}

function parseSourceCountryData(articles: { sourcecountry?: string }[]): CountryData[] {
  const counts = new Map<string, number>();
  for (const a of articles) {
    const c = a.sourcecountry || "Unknown";
    counts.set(c, (counts.get(c) || 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([country, count]) => ({ country, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 15);
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url: string, retries = 2): Promise<unknown> {
  for (let i = 0; i <= retries; i++) {
    const res = await fetch(url);
    if (res.status === 429) {
      await delay(6000);
      continue;
    }
    if (!res.ok) return null;
    const data = await res.json();
    if (data?.error) {
      if (i < retries) { await delay(6000); continue; }
      return null;
    }
    return data;
  }
  return null;
}

export default function TimelinePage() {
  const [query, setQuery] = useState("climate change");
  const [inputValue, setInputValue] = useState("climate change");
  const [timespan, setTimespan] = useState("1w");
  const [loading, setLoading] = useState(true);

  const [volumeData, setVolumeData] = useState<TimelinePoint[]>([]);
  const [toneData, setToneData] = useState<TimelinePoint[]>([]);
  const [toneHistData, setToneHistData] = useState<ToneBin[]>([]);
  const [countryData, setCountryData] = useState<CountryData[]>([]);

  const loadAll = useCallback(async (q: string, ts: string) => {
    setLoading(true);

    try {
      const base = `/api/gdelt/doc?query=${encodeURIComponent(q)}&format=json&timespan=${ts}`;

      const volData = await fetchWithRetry(`${base}&mode=TimelineVol`);
      setVolumeData(parseTimelineData(volData));

      await delay(1500);

      const toneTimeData = await fetchWithRetry(`${base}&mode=TimelineTone`);
      setToneData(parseTimelineData(toneTimeData));

      await delay(1500);

      const [toneChartData, artData] = await Promise.all([
        fetchWithRetry(`${base}&mode=ToneChart`),
        fetchWithRetry(`${base}&mode=ArtList&maxrecords=75`),
      ]);

      setToneHistData(parseToneData(toneChartData));

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const articles = (artData as any)?.articles;
      setCountryData(Array.isArray(articles) ? parseSourceCountryData(articles) : []);
    } catch (e) {
      console.error("Timeline load error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll(query, timespan);
  }, [query, timespan, loadAll]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) setQuery(inputValue.trim());
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-xl font-bold">Event Timeline</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              Temporal analysis of global media coverage
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="glass-strong rounded-xl flex items-center px-3 h-9 flex-1 sm:w-72">
              <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search topic..."
                className="flex-1 bg-transparent border-none text-sm px-2 text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {loading && <Loader2 className="w-3.5 h-3.5 text-accent animate-spin" />}
            </div>
          </form>
        </div>

        <div className="flex items-center gap-1.5 mb-6">
          <Clock className="w-3.5 h-3.5 text-muted-foreground" />
          {timespanOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setTimespan(opt.value)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                timespan === opt.value
                  ? "bg-accent/20 text-accent"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {loading && (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        )}

        {!loading && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-fade-in">
            <VolumeTimeline data={volumeData} title="Article Volume Over Time" />
            <ToneTrend data={toneData} title="Sentiment Trend" />
            <SourceCountryChart data={countryData} title="Top Source Countries" />
            <ToneHistogram data={toneHistData} title="Tone Distribution" />
          </div>
        )}

        {!loading && volumeData.length === 0 && toneData.length === 0 && (
          <div className="text-center py-20">
            <p className="text-sm text-muted-foreground">No timeline data available for this query.</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search term or timespan.</p>
          </div>
        )}
      </div>
    </div>
  );
}
