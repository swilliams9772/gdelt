"use client";

import { useState, useEffect, useRef } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface ToneData {
  bin: number;
  count: number;
}

interface ToneHistogramProps {
  data: ToneData[];
  title?: string;
}

function binColor(bin: number): string {
  if (bin < -5) return "#ef4444";
  if (bin < -2) return "#f97316";
  if (bin < 0) return "#f59e0b";
  if (bin < 2) return "#84cc16";
  if (bin < 5) return "#22c55e";
  return "#10b981";
}

export default function ToneHistogram({ data, title = "Tone Distribution" }: ToneHistogramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 0, h: 256 });

  useEffect(() => {
    function measure() {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        if (width > 0) setDims({ w: Math.floor(width), h: 256 });
      }
    }
    measure();
    const ro = new ResizeObserver(measure);
    if (containerRef.current) ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div ref={containerRef} style={{ width: "100%", height: 256 }}>
          {dims.w > 0 && (
            <BarChart data={data} width={dims.w} height={dims.h} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="bin"
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={{ stroke: "#1e293b" }}
                label={{ value: "Tone", position: "insideBottom", offset: -2, fontSize: 10, fill: "#64748b" }}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111118",
                  border: "1px solid #1e293b",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#e2e8f0",
                }}
                formatter={(value) => [Number(value).toLocaleString(), "Articles"]}
                labelFormatter={(label) => `Tone: ${label}`}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={30}>
                {data.map((d, i) => (
                  <Cell key={i} fill={binColor(d.bin)} fillOpacity={0.8} />
                ))}
              </Bar>
            </BarChart>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
