"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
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
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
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
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
