import type {
  GeoQueryParams,
  GeoResponse,
} from "./types";

function buildParams(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(
    ([, v]) => v !== undefined && v !== ""
  );
  return new URLSearchParams(
    entries.map(([k, v]) => [k, String(v)])
  ).toString();
}

async function fetchWithRetry(url: string, retries = 2): Promise<Response> {
  for (let i = 0; i <= retries; i++) {
    const res = await fetch(url);
    if (res.status === 429 && i < retries) {
      await new Promise((r) => setTimeout(r, 6000));
      continue;
    }
    return res;
  }
  return fetch(url);
}

// ─── GEO API ───

export async function fetchGeoData(params: GeoQueryParams): Promise<GeoResponse> {
  const qs = buildParams({
    query: params.query,
    mode: params.mode ?? "PointData",
    format: "GeoJSON",
    timespan: params.timespan ?? 1440,
    MAXPOINTS: params.maxpoints ?? 250,
    geores: params.geores ?? 1,
    sort: params.sort ?? "date",
    sourcecountry: params.sourcecountry,
    sourcelang: params.sourcelang,
  });
  const res = await fetchWithRetry(`/api/gdelt/geo?${qs}`);
  if (!res.ok) {
    console.warn(`GEO API returned ${res.status}, returning empty`);
    return { type: "FeatureCollection", features: [] };
  }
  const data = await res.json();
  if (data.error) {
    console.warn("GEO API error:", data.error);
    return { type: "FeatureCollection", features: [] };
  }
  return data;
}
