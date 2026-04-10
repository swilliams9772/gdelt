import { NextRequest, NextResponse } from "next/server";
import { waitForSlot } from "@/lib/gdelt/rate-limiter";

const GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("query");

  if (!query) {
    return NextResponse.json({ error: "query parameter is required" }, { status: 400 });
  }

  const params = new URLSearchParams();
  for (const [key, value] of searchParams.entries()) {
    params.set(key, value);
  }

  if (!params.has("format")) params.set("format", "json");
  if (!params.has("mode")) params.set("mode", "ArtList");

  try {
    await waitForSlot();
    const upstream = await fetch(`${GDELT_DOC_URL}?${params.toString()}`);

    const text = await upstream.text();

    if (text.includes("Please limit requests")) {
      return NextResponse.json(
        { error: "Rate limited by GDELT. Please wait 5 seconds between requests." },
        { status: 429 }
      );
    }

    if (!upstream.ok) {
      return NextResponse.json(
        { error: `GDELT DOC API returned ${upstream.status}` },
        { status: upstream.status }
      );
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json({ raw: text }, {
        headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200" },
      });
    }

    return NextResponse.json(data, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (err) {
    console.error("DOC proxy error:", err);
    return NextResponse.json({ error: "Failed to fetch from GDELT DOC API" }, { status: 502 });
  }
}
