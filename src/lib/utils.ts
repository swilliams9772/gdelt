import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { GeoFeature, ArcData } from "./gdelt/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function toneToColor(tone: number): [number, number, number, number] {
  if (tone < -3) return [239, 68, 68, 200];
  if (tone < -1) return [249, 115, 22, 180];
  if (tone < 1) return [107, 114, 128, 160];
  if (tone < 3) return [34, 197, 94, 180];
  return [16, 185, 129, 200];
}

export function toneToHex(tone: number): string {
  if (tone < -3) return "#ef4444";
  if (tone < -1) return "#f97316";
  if (tone < 1) return "#6b7280";
  if (tone < 3) return "#22c55e";
  return "#10b981";
}

export function featuresToArcData(features: GeoFeature[]): ArcData[] {
  const arcs: ArcData[] = [];
  const byCountry = new Map<string, GeoFeature[]>();

  for (const f of features) {
    const country = f.properties.urlsourcecountry || "Unknown";
    if (!byCountry.has(country)) byCountry.set(country, []);
    byCountry.get(country)!.push(f);
  }

  const countries = Array.from(byCountry.entries());
  for (let i = 0; i < Math.min(countries.length, 20); i++) {
    for (let j = i + 1; j < Math.min(countries.length, 20); j++) {
      const [srcCountry, srcFeatures] = countries[i];
      const [tgtCountry, tgtFeatures] = countries[j];
      const srcCenter = getFeatureCenter(srcFeatures);
      const tgtCenter = getFeatureCenter(tgtFeatures);
      if (!srcCenter || !tgtCenter) continue;

      const avgTone =
        (srcFeatures.reduce((s, f) => s + f.properties.urltone, 0) / srcFeatures.length +
          tgtFeatures.reduce((s, f) => s + f.properties.urltone, 0) / tgtFeatures.length) /
        2;

      arcs.push({
        source: srcCenter,
        target: tgtCenter,
        sourceCountry: srcCountry,
        targetCountry: tgtCountry,
        count: srcFeatures.length + tgtFeatures.length,
        tone: avgTone,
      });
    }
  }

  return arcs.sort((a, b) => b.count - a.count).slice(0, 50);
}

function getFeatureCenter(features: GeoFeature[]): [number, number] | null {
  if (features.length === 0) return null;
  let lng = 0,
    lat = 0;
  for (const f of features) {
    lng += f.geometry.coordinates[0];
    lat += f.geometry.coordinates[1];
  }
  return [lng / features.length, lat / features.length];
}

export function parseCSV(csv: string): Record<string, string>[] {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) return [];
  const headers = lines[0].split(",").map((h) => h.trim().replace(/"/g, ""));
  return lines.slice(1).map((line) => {
    const values = line.split(",").map((v) => v.trim().replace(/"/g, ""));
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      obj[h] = values[i] ?? "";
    });
    return obj;
  });
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  if (dateStr.length === 14) {
    const y = dateStr.slice(0, 4);
    const m = dateStr.slice(4, 6);
    const d = dateStr.slice(6, 8);
    const h = dateStr.slice(8, 10);
    const min = dateStr.slice(10, 12);
    return `${y}-${m}-${d} ${h}:${min}`;
  }
  try {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

export function truncate(str: string, max: number): string {
  if (str.length <= max) return str;
  return str.slice(0, max - 1) + "…";
}
