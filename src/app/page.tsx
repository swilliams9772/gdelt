"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Search, Loader2, X } from "lucide-react";
import dynamic from "next/dynamic";
import { fetchGeoData } from "@/lib/gdelt/client";
import { featuresToArcData } from "@/lib/utils";
import { CATEGORY_COLORS, CATEGORY_LABELS } from "@/lib/gdelt/constants";
import type { GeoFeature, GeoResponse } from "@/lib/gdelt/types";

const GlobeView = dynamic(() => import("@/components/globe/GlobeView"), { ssr: false });

const categories = Object.entries(CATEGORY_LABELS);

export default function GlobePage() {
  const [query, setQuery] = useState("conflict");
  const [inputValue, setInputValue] = useState("conflict");
  const [data, setData] = useState<GeoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedFeature, setSelectedFeature] = useState<GeoFeature | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("");

  const loadData = useCallback(async (q: string) => {
    setLoading(true);
    try {
      const res = await fetchGeoData({
        query: q,
        mode: "PointData",
        timespan: 1440,
        maxpoints: 250,
      });
      setData(res);
    } catch (e) {
      console.error("Failed to load geo data:", e);
      setData({ type: "FeatureCollection", features: [] });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(query);
  }, [query, loadData]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) {
      setQuery(inputValue.trim());
      setActiveCategory("");
    }
  };

  const handleCategoryClick = (key: string) => {
    const label = CATEGORY_LABELS[key].toLowerCase();
    setActiveCategory(key);
    setInputValue(label);
    setQuery(label);
  };

  const features = data?.features ?? [];
  const arcs = useMemo(() => featuresToArcData(features), [features]);

  const stats = useMemo(() => {
    if (!features.length) return { total: 0, avgTone: 0, countries: 0 };
    const tones = features.map((f) => f.properties.urltone);
    const countries = new Set(features.map((f) => f.properties.urlsourcecountry));
    return {
      total: features.length,
      avgTone: tones.reduce((a, b) => a + b, 0) / tones.length,
      countries: countries.size,
    };
  }, [features]);

  return (
    <div className="relative h-[calc(100vh-3.5rem)] w-full overflow-hidden">
      <GlobeView
        features={features}
        arcs={arcs}
        onFeatureClick={setSelectedFeature}
      />

      {/* Search bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30 w-full max-w-lg px-4">
        <form onSubmit={handleSearch} className="relative">
          <div className="glass-strong rounded-2xl glow-blue">
            <div className="flex items-center px-4 h-12">
              <Search className="w-4 h-4 text-muted-foreground shrink-0" />
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search global events..."
                className="flex-1 bg-transparent border-none text-sm px-3 py-2 text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {loading && <Loader2 className="w-4 h-4 text-accent animate-spin shrink-0" />}
            </div>
          </div>
        </form>

        {/* Category chips */}
        <div className="flex flex-wrap gap-1.5 mt-2.5 justify-center">
          {categories.map(([key, label]) => (
            <button
              key={key}
              onClick={() => handleCategoryClick(key)}
              className={`px-2.5 py-1 rounded-full text-[10px] font-medium transition-all duration-200 ${
                activeCategory === key
                  ? "text-white shadow-lg"
                  : "glass text-muted-foreground hover:text-foreground"
              }`}
              style={
                activeCategory === key
                  ? { backgroundColor: CATEGORY_COLORS[key], boxShadow: `0 0 12px ${CATEGORY_COLORS[key]}40` }
                  : {}
              }
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Stats panel */}
      <div className="absolute bottom-4 right-4 z-30 glass rounded-xl p-4 min-w-[180px] animate-fade-in">
        <h3 className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3">Live Stats</h3>
        <div className="space-y-2.5">
          <div>
            <div className="text-xl font-mono font-bold">{stats.total.toLocaleString()}</div>
            <div className="text-[10px] text-muted-foreground">Events tracked</div>
          </div>
          <div>
            <div className={`text-lg font-mono font-bold ${stats.avgTone < 0 ? "text-red-400" : "text-green-400"}`}>
              {stats.avgTone >= 0 ? "+" : ""}{stats.avgTone.toFixed(1)}
            </div>
            <div className="text-[10px] text-muted-foreground">Avg. tone</div>
          </div>
          <div>
            <div className="text-lg font-mono font-bold text-blue-400">{stats.countries}</div>
            <div className="text-[10px] text-muted-foreground">Countries</div>
          </div>
        </div>
      </div>

      {/* Feature detail panel */}
      {selectedFeature && (
        <div className="absolute top-4 right-4 z-30 glass-strong rounded-xl p-5 w-80 animate-slide-up">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-sm font-semibold leading-tight pr-6">{selectedFeature.properties.name}</h3>
            <button
              onClick={() => setSelectedFeature(null)}
              className="text-muted-foreground hover:text-foreground transition-colors p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Source</span>
              <span className="font-medium">{selectedFeature.properties.domain}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tone</span>
              <span className={`font-mono font-medium ${selectedFeature.properties.urltone < 0 ? "text-red-400" : "text-green-400"}`}>
                {selectedFeature.properties.urltone.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Language</span>
              <span>{selectedFeature.properties.urllang || "N/A"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Location</span>
              <span className="font-mono text-[10px]">
                {selectedFeature.geometry.coordinates[1].toFixed(3)}, {selectedFeature.geometry.coordinates[0].toFixed(3)}
              </span>
            </div>
            {selectedFeature.properties.url && (
              <a
                href={selectedFeature.properties.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block mt-3 text-center py-2 rounded-lg bg-accent/20 text-accent hover:bg-accent/30 transition-colors text-xs font-medium"
              >
                Read Article →
              </a>
            )}
          </div>
        </div>
      )}

      {/* Loading overlay */}
      {loading && features.length === 0 && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="w-8 h-8 border-2 border-muted border-t-accent rounded-full animate-spin mb-3" />
          <p className="text-xs text-muted-foreground">Loading global events...</p>
        </div>
      )}
    </div>
  );
}
