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
import { NETWORK_COLORS } from "@/lib/gdelt/constants";

interface StationData {
  station: string;
  value: number;
}

interface StationChartProps {
  data: StationData[];
  title?: string;
}

export default function StationChart({ data, title = "Mentions by Station" }: StationChartProps) {
  const sorted = [...data].sort((a, b) => b.value - a.value).slice(0, 15);
  const containerRef = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(0);

  useEffect(() => {
    function measure() {
      if (containerRef.current) {
        const { width } = containerRef.current.getBoundingClientRect();
        if (width > 0) setW(Math.floor(width));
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
        <div ref={containerRef} style={{ width: "100%", height: 320 }}>
          {w > 0 && (
            <BarChart data={sorted} layout="vertical" width={w} height={320} margin={{ top: 5, right: 15, left: 5, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis
                type="number"
                tick={{ fontSize: 10, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                dataKey="station"
                type="category"
                tick={{ fontSize: 9, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={false}
                width={100}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111118",
                  border: "1px solid #1e293b",
                  borderRadius: "8px",
                  fontSize: "12px",
                  color: "#e2e8f0",
                }}
                formatter={(value) => [Number(value).toFixed(1), "Mentions"]}
              />
              <Bar dataKey="value" radius={[0, 4, 4, 0]} maxBarSize={20}>
                {sorted.map((d, i) => {
                  const key = Object.keys(NETWORK_COLORS).find(
                    (k) => d.station.toUpperCase().includes(k)
                  );
                  return (
                    <Cell key={i} fill={key ? NETWORK_COLORS[key] : "#6366f1"} fillOpacity={0.8} />
                  );
                })}
              </Bar>
            </BarChart>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
