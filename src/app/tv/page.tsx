"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, Tv } from "lucide-react";
import StationChart from "@/components/tv/StationChart";
import MentionTimeline from "@/components/tv/MentionTimeline";
import WordCloud from "@/components/tv/WordCloud";
import { NETWORK_COLORS } from "@/lib/gdelt/constants";
import { Spinner } from "@/components/ui/loading";

interface StationData {
  station: string;
  value: number;
}

interface TimelinePoint {
  date: string;
  [key: string]: string | number;
}

interface WordCloudWord {
  text: string;
  value: number;
}

const networks = [
  "CNN",
  "MSNBC",
  "FOXNEWS",
  "BBCNEWS",
  "CSPAN",
  "BLOOMBERG",
  "CNBC",
];

function parseStationData(raw: Record<string, string>[]): StationData[] {
  return raw
    .filter((r) => r.Station || r.station)
    .map((r) => ({
      station: r.Station || r.station || "",
      value: parseFloat(r.Value || r.value || r.Count || r.count || "0"),
    }))
    .filter((d) => d.station && !isNaN(d.value) && d.value > 0);
}

function parseTimelineToMultiLine(
  raw: Record<string, string>[]
): { data: TimelinePoint[]; stations: string[] } {
  const stationSet = new Set<string>();
  const byDate = new Map<string, Record<string, number>>();

  for (const row of raw) {
    const date = row.Date || row.date || "";
    const station = row.Series || row.series || row.Station || row.station || "All";
    const value = parseFloat(row.Value || row.value || "0");
    if (!date || isNaN(value)) continue;

    stationSet.add(station);
    if (!byDate.has(date)) byDate.set(date, {});
    byDate.get(date)![station] = value;
  }

  const stations = Array.from(stationSet).slice(0, 8);
  const data: TimelinePoint[] = Array.from(byDate.entries()).map(([date, values]) => ({
    date: formatTVDate(date),
    ...values,
  }));

  return { data, stations };
}

function formatTVDate(d: string): string {
  if (!d) return "";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return d.slice(0, 10);
  }
}

function parseWordCloudFromTimeline(raw: Record<string, string>[]): WordCloudWord[] {
  const counts = new Map<string, number>();
  for (const row of raw) {
    const station = row.Series || row.series || row.Station || row.station;
    const value = parseFloat(row.Value || row.value || "0");
    if (station && !isNaN(value)) {
      counts.set(station, (counts.get(station) || 0) + value);
    }
  }
  return Array.from(counts.entries())
    .map(([text, value]) => ({ text, value }))
    .sort((a, b) => b.value - a.value);
}

export default function TVPage() {
  const [query, setQuery] = useState("election");
  const [inputValue, setInputValue] = useState("election");
  const [loading, setLoading] = useState(true);

  const [stationData, setStationData] = useState<StationData[]>([]);
  const [timelineData, setTimelineData] = useState<TimelinePoint[]>([]);
  const [timelineStations, setTimelineStations] = useState<string[]>([]);
  const [wordCloudData, setWordCloudData] = useState<WordCloudWord[]>([]);

  const loadAll = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const base = `/api/gdelt/tv?query=${encodeURIComponent(q)}&format=json&datanorm=perc&last24=yes`;

      const timelineRes = await fetch(`${base}&mode=TimelineVol&datacomb=sep&timelinesmooth=5`);
      const timelineJson = timelineRes.ok ? await timelineRes.json() : null;

      if (Array.isArray(timelineJson) && timelineJson.length > 0 && !timelineJson[0]?.error) {
        const { data, stations } = parseTimelineToMultiLine(timelineJson);
        setTimelineData(data);
        setTimelineStations(stations);
        setWordCloudData(parseWordCloudFromTimeline(timelineJson));
        setStationData(
          parseWordCloudFromTimeline(timelineJson).map((w) => ({
            station: w.text,
            value: w.value,
          }))
        );
      } else {
        setTimelineData([]);
        setTimelineStations([]);
        setWordCloudData([]);
        setStationData([]);
      }
    } catch (e) {
      console.error("TV load error:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll(query);
  }, [query, loadAll]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) setQuery(inputValue.trim());
  };

  const stationColors: Record<string, string> = {};
  for (const s of timelineStations) {
    const key = Object.keys(NETWORK_COLORS).find((k) =>
      s.toUpperCase().includes(k)
    );
    stationColors[s] = key ? NETWORK_COLORS[key] : "#6366f1";
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Tv className="w-5 h-5 text-accent" />
              <h1 className="text-xl font-bold">TV News Analysis</h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Search 2M+ hours of television news from 150+ stations
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="glass-strong rounded-xl flex items-center px-3 h-9 flex-1 sm:w-72">
              <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search TV mentions..."
                className="flex-1 bg-transparent border-none text-sm px-2 text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {loading && <Loader2 className="w-3.5 h-3.5 text-accent animate-spin" />}
            </div>
          </form>
        </div>

        {/* Quick network chips */}
        <div className="flex flex-wrap gap-1.5 mb-6">
          {networks.map((n) => (
            <button
              key={n}
              onClick={() => {
                const base = query.replace(/\s*(station|network|market):\S+/gi, "").trim();
                const newQ = `${base} station:${n}`;
                setInputValue(newQ);
                setQuery(newQ);
              }}
              className="px-2.5 py-1 rounded-full text-[10px] font-medium glass text-muted-foreground hover:text-foreground transition-all"
              style={{ borderColor: NETWORK_COLORS[n] + "40" }}
            >
              <span className="w-1.5 h-1.5 rounded-full inline-block mr-1" style={{ backgroundColor: NETWORK_COLORS[n] }} />
              {n}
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
            <StationChart data={stationData} />
            <WordCloud words={wordCloudData} title="Network Distribution" />
            <div className="lg:col-span-2">
              <MentionTimeline
                data={timelineData}
                stations={timelineStations}
                colors={stationColors}
              />
            </div>
          </div>
        )}

        {!loading && stationData.length === 0 && (
          <div className="text-center py-20">
            <p className="text-sm text-muted-foreground">No TV data available for this query.</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search term.</p>
          </div>
        )}
      </div>
    </div>
  );
}
