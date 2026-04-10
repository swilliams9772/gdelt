import { NextRequest, NextResponse } from "next/server";
import { waitForSlot } from "@/lib/gdelt/rate-limiter";

const GDELT_TV_URL = "https://api.gdeltproject.org/api/v2/tv/tv";

function parseCSVtoJSON(csv: string): Record<string, string>[] {
  const lines = csv.trim().split("\n");
  if (lines.length < 2) return [];

  const headerLine = lines[0];
  const headers: string[] = [];
  let current = "";
  let inQuotes = false;
  for (const char of headerLine) {
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === "," && !inQuotes) {
      headers.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  headers.push(current.trim());

  return lines.slice(1).map((line) => {
    const values: string[] = [];
    let val = "";
    let inQ = false;
    for (const char of line) {
      if (char === '"') {
        inQ = !inQ;
      } else if (char === "," && !inQ) {
        values.push(val.trim());
        val = "";
      } else {
        val += char;
      }
    }
    values.push(val.trim());

    const obj: Record<string, string> = {};
    headers.forEach((h, i) => {
      const key = h.replace(/\s*\(.*?\)\s*/g, "").trim();
      obj[key] = values[i] ?? "";
    });
    return obj;
  });
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  let query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "query parameter is required" }, { status: 400 });
  }

  const hasStation = /station:/i.test(query);
  const hasMarket = /market:/i.test(query);
  const hasNetwork = /network:/i.test(query);
  if (!hasStation && !hasMarket && !hasNetwork) {
    query = `${query} market:"National"`;
  }

  const params = new URLSearchParams();
  for (const [key, value] of searchParams.entries()) {
    if (key !== "query") params.set(key, value);
  }
  params.set("query", query);

  const wantJSON = params.get("format") === "json";
  if (wantJSON) {
    params.set("format", "csv");
  }

  if (!params.has("mode")) params.set("mode", "TimelineVol");

  try {
    await waitForSlot();
    const upstream = await fetch(`${GDELT_TV_URL}?${params.toString()}`);

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `GDELT TV API returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    const text = await upstream.text();

    if (text.includes("Your query must contain")) {
      return NextResponse.json(
        { error: text.trim() },
        { status: 400 }
      );
    }

    if (wantJSON) {
      const data = parseCSVtoJSON(text);
      return NextResponse.json(data, {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
        },
      });
    }

    return new NextResponse(text, {
      headers: {
        "Content-Type": "text/csv",
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
      },
    });
  } catch (err) {
    console.error("TV proxy error:", err);
    return NextResponse.json({ error: "Failed to fetch from GDELT TV API" }, { status: 502 });
  }
}
