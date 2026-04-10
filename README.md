# GDELT Pulse — Global Event Intelligence

Cutting-edge geospatial visualizations and analysis of global events powered by [GDELT](https://www.gdeltproject.org/) data.

## Features

- **3D Globe View** — Interactive deck.gl globe with ScatterplotLayer for events and ArcLayer for cross-country connections
- **Heatmap Explorer** — Toggle between smooth heatmaps, 3D hexagonal bins, and point clusters with adjustable time windows
- **Event Timeline** — Multi-panel Recharts dashboard with volume, sentiment, source country, and tone distribution charts
- **TV News Analysis** — Station comparison, mention timelines, and word cloud analysis across 150+ broadcast stations
- **Article Search** — Full-text search across 65+ languages with filtering by time, language, sort order, and tone analysis

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **deck.gl 9** + react-map-gl + **MapLibre GL JS** (open-source, no API key)
- **Recharts** for chart visualizations
- **Tailwind CSS v4** for styling
- **Zustand** for state management
- **OpenFreeMap** tiles (free, no sign-up, no API key)

## Getting Started

### Prerequisites

- Node.js 18+

No API keys or accounts are required. All map tiles and data APIs are free and open.

### Setup

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build

```bash
npm run build
npm start
```

## GDELT APIs Used

All APIs are free and require no authentication:

| API | Endpoint | Description |
|-----|----------|-------------|
| GEO v2 | `api.gdeltproject.org/api/v2/geo/geo` | GeoJSON event locations, heatmaps |
| DOC v2 | `api.gdeltproject.org/api/v2/doc/doc` | Articles, timelines, tone charts |
| TV v2 | `api.gdeltproject.org/api/v2/tv/tv` | Television news search and analytics |

## Map Tiles

Base maps are provided by [OpenFreeMap](https://openfreemap.org/) via [MapLibre GL JS](https://maplibre.org/). Both are fully open-source and free to use with no API key, no rate limits, and no sign-up.

## Architecture

API requests are proxied through Next.js API routes (`/api/gdelt/*`) to handle CORS and add response caching.

## Notes

- GDELT's free GEO API updates every 15 minutes with a 7-day rolling window.
- GDELT's free DOC API searches a rolling 3-month window back to January 2017.
- The TV API searches 2M+ hours of TV news from July 2009 to present.
