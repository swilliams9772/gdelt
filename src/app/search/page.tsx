"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, Loader2, Newspaper, TrendingUp, TrendingDown } from "lucide-react";
import ArticleCard from "@/components/search/ArticleCard";
import SearchFilters from "@/components/search/SearchFilters";
import ToneHistogram from "@/components/charts/ToneHistogram";
import { Spinner } from "@/components/ui/loading";

interface Article {
  url: string;
  url_mobile: string;
  title: string;
  seendate: string;
  socialimage: string;
  domain: string;
  language: string;
  sourcecountry: string;
  tone: number;
}

interface ToneBin {
  bin: number;
  count: number;
}

export default function SearchPage() {
  const [query, setQuery] = useState("artificial intelligence");
  const [inputValue, setInputValue] = useState("artificial intelligence");
  const [timespan, setTimespan] = useState("1w");
  const [sortBy, setSortBy] = useState("HybridRel");
  const [lang, setLang] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [toneData, setToneData] = useState<ToneBin[]>([]);
  const [loading, setLoading] = useState(true);

  const loadArticles = useCallback(async (q: string, ts: string, sort: string, language: string) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        query: q,
        mode: "ArtList",
        format: "json",
        timespan: ts,
        maxrecords: "75",
        sort,
      });
      if (language) params.set("sourcelang", language);

      const toneParams = new URLSearchParams({
        query: q,
        mode: "ToneChart",
        format: "json",
        timespan: ts,
      });
      if (language) toneParams.set("sourcelang", language);

      const artRes = await fetch(`/api/gdelt/doc?${params}`);
      const artJson = artRes.ok ? await artRes.json() : null;

      if (artJson?.articles) {
        setArticles(
          artJson.articles.map((a: Record<string, unknown>) => ({
            ...a,
            tone: typeof a.tone === "number" ? a.tone : parseFloat(String(a.tone || "0")),
          }))
        );
      } else {
        setArticles([]);
      }

      await new Promise((r) => setTimeout(r, 1500));

      const toneRes = await fetch(`/api/gdelt/doc?${toneParams}`);
      const toneJson = toneRes.ok ? await toneRes.json() : null;

      if (toneJson?.tonechart && Array.isArray(toneJson.tonechart)) {
        setToneData(
          toneJson.tonechart.map((item: { bin?: number; count?: number }) => ({
            bin: item.bin ?? 0,
            count: item.count ?? 0,
          }))
        );
      } else if (Array.isArray(toneJson)) {
        setToneData(
          toneJson.map((item: { bin?: number; count?: number }) => ({
            bin: item.bin ?? 0,
            count: item.count ?? 0,
          }))
        );
      } else {
        setToneData([]);
      }
    } catch (e) {
      console.error("Search error:", e);
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArticles(query, timespan, sortBy, lang);
  }, [query, timespan, sortBy, lang, loadArticles]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim()) setQuery(inputValue.trim());
  };

  const avgTone = articles.length > 0
    ? articles.reduce((s, a) => s + a.tone, 0) / articles.length
    : 0;

  const domains = new Set(articles.map((a) => a.domain));

  return (
    <div className="min-h-[calc(100vh-3.5rem)] bg-background">
      <div className="max-w-screen-xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-accent" />
              <h1 className="text-xl font-bold">Article Search</h1>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Full-text search across 65+ languages of global news
            </p>
          </div>

          <form onSubmit={handleSearch} className="flex items-center gap-2 w-full sm:w-auto">
            <div className="glass-strong rounded-xl flex items-center px-3 h-9 flex-1 sm:w-80">
              <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
              <input
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Search articles..."
                className="flex-1 bg-transparent border-none text-sm px-2 text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              {loading && <Loader2 className="w-3.5 h-3.5 text-accent animate-spin" />}
            </div>
          </form>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-4">
            <SearchFilters
              timespan={timespan}
              onTimespanChange={setTimespan}
              sortBy={sortBy}
              onSortChange={setSortBy}
              lang={lang}
              onLangChange={setLang}
            />

            {/* Stats */}
            <div className="glass-strong rounded-xl p-4 space-y-3">
              <h3 className="text-[10px] uppercase tracking-widest text-muted-foreground">Results</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Articles</span>
                  <span className="font-mono font-bold">{articles.length}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Sources</span>
                  <span className="font-mono font-bold">{domains.size}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Avg. Tone</span>
                  <span className="font-mono font-bold flex items-center gap-1">
                    {avgTone < 0 ? (
                      <TrendingDown className="w-3 h-3 text-red-400" />
                    ) : (
                      <TrendingUp className="w-3 h-3 text-green-400" />
                    )}
                    <span className={avgTone < 0 ? "text-red-400" : "text-green-400"}>
                      {avgTone.toFixed(2)}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            {toneData.length > 0 && <ToneHistogram data={toneData} />}
          </div>

          {/* Article grid */}
          <div className="lg:col-span-3">
            {loading && (
              <div className="flex justify-center py-20">
                <Spinner />
              </div>
            )}

            {!loading && articles.length === 0 && (
              <div className="text-center py-20">
                <p className="text-sm text-muted-foreground">No articles found.</p>
                <p className="text-xs text-muted-foreground mt-1">Try adjusting your search or filters.</p>
              </div>
            )}

            {!loading && articles.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 animate-fade-in">
                {articles.map((article, i) => (
                  <ArticleCard key={`${article.url}-${i}`} article={article} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
