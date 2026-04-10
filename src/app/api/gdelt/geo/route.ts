import { NextRequest, NextResponse } from "next/server";
import { countryToCoords } from "@/lib/gdelt/geocode";
import { waitForSlot } from "@/lib/gdelt/rate-limiter";

const GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "query parameter is required" }, { status: 400 });
  }

  const maxPoints = parseInt(searchParams.get("MAXPOINTS") || searchParams.get("maxpoints") || "250", 10);
  const timespan = searchParams.get("timespan") || "24h";

  const timespanMinutes = parseInt(timespan, 10);
  const docTimespan = isNaN(timespanMinutes)
    ? timespan
    : timespanMinutes <= 60 ? "24h"
    : timespanMinutes <= 1440 ? "24h"
    : timespanMinutes <= 4320 ? "3d"
    : timespanMinutes <= 10080 ? "1w"
    : "2w";

  try {
    const params = new URLSearchParams({
      query,
      mode: "ArtList",
      format: "json",
      maxrecords: String(Math.min(maxPoints, 250)),
      timespan: docTimespan,
      sort: "DateDesc",
    });

    await waitForSlot();
    const upstream = await fetch(`${GDELT_DOC_URL}?${params.toString()}`);

    if (!upstream.ok) {
      const text = await upstream.text();
      if (text.includes("Please limit requests")) {
        return NextResponse.json(
          { error: "Rate limited by GDELT. Please wait a few seconds." },
          { status: 429 }
        );
      }
      return NextResponse.json(
        { error: `GDELT DOC API returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const text = await upstream.text();
    if (text.includes("Please limit requests")) {
      return NextResponse.json(
        { error: "Rate limited by GDELT. Please wait a few seconds." },
        { status: 429 }
      );
    }

    let data: { articles?: Array<Record<string, unknown>> };
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json(
        { type: "FeatureCollection", features: [] },
        { headers: { "Cache-Control": "public, s-maxage=60" } }
      );
    }

    const articles = data.articles || [];
    const features = [];

    for (const article of articles) {
      const country = String(article.sourcecountry || "");
      const coords = countryToCoords(country);
      if (!coords) continue;

      features.push({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: coords,
        },
        properties: {
          name: String(article.title || ""),
          url: String(article.url || ""),
          urltone: typeof article.tone === "number" ? article.tone : parseFloat(String(article.tone || "0")) || 0,
          urlpubtone: typeof article.tone === "number" ? article.tone : 0,
          urlsocialimage: String(article.socialimage || ""),
          urllang: String(article.language || ""),
          urlsourcecountry: country,
          urlsourcelang: String(article.language || ""),
          domain: String(article.domain || ""),
          sharingimage: String(article.socialimage || ""),
          count: 1,
        },
      });
    }

    const geojson = {
      type: "FeatureCollection",
      features,
    };

    return NextResponse.json(geojson, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("GEO proxy error:", err);
    return NextResponse.json({ error: "Failed to fetch geo data" }, { status: 502 });
  }
}
