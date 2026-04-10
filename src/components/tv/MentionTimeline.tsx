"use client";

import { useState, useEffect, useRef } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

interface TimelinePoint {
  date: string;
  [station: string]: string | number;
}

interface MentionTimelineProps {
  data: TimelinePoint[];
  stations: string[];
  colors: Record<string, string>;
  title?: string;
}

export default function MentionTimeline({
  data,
  stations,
  colors,
  title = "Mention Volume Over Time",
}: MentionTimelineProps) {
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
            <LineChart data={data} width={w} height={320} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9, fill: "#94a3b8" }}
                tickLine={false}
                axisLine={{ stroke: "#1e293b" }}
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
                  fontSize: "11px",
                  color: "#e2e8f0",
                }}
              />
              <Legend
                wrapperStyle={{ fontSize: "10px", color: "#94a3b8" }}
                iconSize={8}
              />
              {stations.map((station) => (
                <Line
                  key={station}
                  type="monotone"
                  dataKey={station}
                  stroke={colors[station] || "#6366f1"}
                  strokeWidth={1.5}
                  dot={false}
                  activeDot={{ r: 3 }}
                />
              ))}
            </LineChart>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
