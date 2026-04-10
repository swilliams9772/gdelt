"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, Layers, Grid3X3, MapPin, Flame } from "lucide-react";
import dynamic from "next/dynamic";
import { fetchGeoData } from "@/lib/gdelt/client";
import type { GeoResponse } from "@/lib/gdelt/types";

const HeatmapView = dynamic(() => import("@/components/map/HeatmapView"), { ssr: false });

type LayerMode = "heatmap" | "hexagon" | "points";

const layerOptions: { mode: LayerMode; label: string; icon: React.ReactNode }[] = [
  { mode: "heatmap", label: "Heatmap", icon: <Flame className="w-3.5 h-3.5" /> },
  { mode: "hexagon", label: "Hexagons", icon: <Grid3X3 className="w-3.5 h-3.5" /> },
  { mode: "points", label: "Points", icon: <MapPin className="w-3.5 h-3.5" /> },
];

const timespanOptions = [
  { value: 60, label: "1h" },
  { value: 240, label: "4h" },
  { value: 720, label: "12h" },
  { value: 1440, label: "24h" },
  { value: 4320, label: "3d" },
  { value: 10080, label: "7d" },
];

export default function HeatmapPage() {
  const [query, setQuery] = useState("protest");
  const [inputValue, setInputValue] = useState("protest");
  const [layerMode, setLayerMode] = useState<LayerMode>("heatmap");
  const [timespan, setTimespan] = useState(1440);
  const [data, setData] = useState<GeoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [viewState, setViewState] = useState({
    longitude: 0,
    latitude: 30,
    zoom: 2,
    pitch: layerMode === "hexagon" ? 45 : 0,
    bearing: 0,
  });

  const loadData = useCallback(async (q: string, ts: number) => {
    setLoading(true);
    try {
      const res = await fetchGeoData({
        query: q,
        mode: "PointData",
        timespan: ts,
        maxpoints: 250,
      });
      setData(res);
    } catch (e) {
      console.error("Failed to load heatmap data:", e);
      setData({ type: "FeatureCollection", features: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(query, timespan);
  }, [query, timespan, loadData]);

  useEffect(() => {
    setViewState((vs) => ({
      ...vs,
      pitch: layerMode === "hexagon" ? 45 : 0,
    }));
  }, [layerMode]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) setQuery(inputValue.trim());
  };

  const features = data?.features ?? [];

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      <HeatmapView
        features={features}
        layerMode={layerMode}
        viewState={viewState}
        onViewStateChange={({ viewState: vs }) => setViewState(vs)}
      />

      {/* Search + Controls */}
      <div className="absolute top-4 left-4 z-30 flex flex-col gap-2.5 w-72">
        <form onSubmit={handleSearch} className="glass-strong rounded-xl glow-blue">
          <div className="flex items-center px-3 h-10">
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search events..."
              className="flex-1 bg-transparent border-none text-sm px-2 py-1 text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            {loading && <Loader2 className="w-3.5 h-3.5 text-accent animate-spin shrink-0" />}
          </div>
        </form>

        {/* Layer toggle */}
        <div className="glass-strong rounded-xl p-2">
          <div className="flex items-center gap-1 mb-2 px-1">
            <Layers className="w-3 h-3 text-muted-foreground" />
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Layer</span>
          </div>
          <div className="flex gap-1">
            {layerOptions.map((opt) => (
              <button
                key={opt.mode}
                onClick={() => setLayerMode(opt.mode)}
                className={`flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[10px] font-medium transition-all ${
                  layerMode === opt.mode
                    ? "bg-accent/20 text-accent"
                    : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                }`}
              >
                {opt.icon}
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Timespan */}
        <div className="glass-strong rounded-xl p-2">
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground px-1">Timespan</span>
          <div className="flex gap-1 mt-2">
            {timespanOptions.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTimespan(opt.value)}
                className={`flex-1 py-1 rounded-lg text-[10px] font-medium transition-all ${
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
      </div>

      {/* Stats */}
      <div className="absolute bottom-4 left-4 z-30 glass rounded-xl p-3 animate-fade-in">
        <div className="flex items-center gap-4 text-xs">
          <div>
            <span className="text-muted-foreground">Events: </span>
            <span className="font-mono font-bold">{features.length.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Query: </span>
            <span className="font-medium text-accent">{query}</span>
          </div>
        </div>
      </div>

      {/* Color legend */}
      <div className="absolute bottom-4 right-4 z-30 glass rounded-xl p-3 animate-fade-in">
        <span className="text-[10px] text-muted-foreground block mb-2">Density</span>
        <div className="flex items-center gap-0.5">
          {["#41b6c4", "#7fcdbb", "#c7e9b4", "#ffffcc", "#feb24c", "#f03b20"].map((c) => (
            <div key={c} className="w-6 h-3 rounded-sm" style={{ backgroundColor: c }} />
          ))}
        </div>
        <div className="flex justify-between text-[8px] text-muted-foreground mt-0.5">
          <span>Low</span>
          <span>High</span>
        </div>
      </div>
    </div>
  );
}
