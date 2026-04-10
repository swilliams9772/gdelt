"use client";

import { useRef, useEffect, useMemo } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface WordCloudWord {
  text: string;
  value: number;
}

interface WordCloudProps {
  words: WordCloudWord[];
  title?: string;
}

const CLOUD_COLORS = [
  "#3b82f6",
  "#22c55e",
  "#f59e0b",
  "#ef4444",
  "#a855f7",
  "#06b6d4",
  "#ec4899",
  "#f97316",
  "#8b5cf6",
  "#14b8a6",
];

export default function WordCloud({ words, title = "Top Terms" }: WordCloudProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const sortedWords = useMemo(
    () => [...words].sort((a, b) => b.value - a.value).slice(0, 60),
    [words]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || sortedWords.length === 0) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, width, height);

    const maxVal = sortedWords[0]?.value ?? 1;
    const minVal = sortedWords[sortedWords.length - 1]?.value ?? 0;
    const range = Math.max(maxVal - minVal, 1);

    const placed: { x: number; y: number; w: number; h: number }[] = [];

    for (let i = 0; i < sortedWords.length; i++) {
      const word = sortedWords[i];
      const normalized = (word.value - minVal) / range;
      const fontSize = Math.max(10, Math.round(normalized * 36 + 10));

      ctx.font = `${i < 5 ? "bold" : "500"} ${fontSize}px system-ui, sans-serif`;
      const metrics = ctx.measureText(word.text);
      const w = metrics.width + 8;
      const h = fontSize + 6;

      let placed_ = false;
      for (let attempt = 0; attempt < 200; attempt++) {
        const angle = attempt * 0.3;
        const radius = attempt * 1.8;
        const x = width / 2 + Math.cos(angle) * radius - w / 2;
        const y = height / 2 + Math.sin(angle) * radius - h / 2;

        if (x < 0 || y < 0 || x + w > width || y + h > height) continue;

        const overlaps = placed.some(
          (p) => !(x + w < p.x || x > p.x + p.w || y + h < p.y || y > p.y + p.h)
        );

        if (!overlaps) {
          ctx.fillStyle = CLOUD_COLORS[i % CLOUD_COLORS.length];
          ctx.globalAlpha = 0.6 + normalized * 0.4;
          ctx.fillText(word.text, x + 4, y + fontSize);
          placed.push({ x, y, w, h });
          placed_ = true;
          break;
        }
      }

      if (!placed_) break;
    }

    ctx.globalAlpha = 1;
  }, [sortedWords]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 relative">
          {sortedWords.length === 0 ? (
            <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
              No word cloud data available
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              className="w-full h-full"
              style={{ display: "block" }}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
