export const GDELT_GEO_URL = "https://api.gdeltproject.org/api/v2/geo/geo";
export const GDELT_DOC_URL = "https://api.gdeltproject.org/api/v2/doc/doc";
export const GDELT_TV_URL = "https://api.gdeltproject.org/api/v2/tv/tv";

export const CATEGORY_COLORS: Record<string, string> = {
  conflict_security: "#ef4444",
  politics_governance: "#3b82f6",
  crime_justice: "#f59e0b",
  economy_business: "#22c55e",
  science_health: "#a855f7",
  disaster_emergency: "#f97316",
  society_culture: "#ec4899",
  technology: "#06b6d4",
};

export const CATEGORY_LABELS: Record<string, string> = {
  conflict_security: "Conflict",
  politics_governance: "Politics",
  crime_justice: "Crime",
  economy_business: "Economy",
  science_health: "Health",
  disaster_emergency: "Disaster",
  society_culture: "Society",
  technology: "Tech",
};

export const TONE_COLORS = {
  negative: "#ef4444",
  neutral: "#6b7280",
  positive: "#22c55e",
};

export const NETWORK_COLORS: Record<string, string> = {
  CNN: "#cc0000",
  MSNBC: "#0072c6",
  FOXNEWS: "#003366",
  BBCNEWS: "#bb1919",
  CSPAN: "#282828",
  BLOOMBERG: "#472a91",
  CNBC: "#005594",
  ALJAZEERA: "#da9100",
};

export const DEFAULT_QUERY = "conflict";

export const MAP_STYLE = "https://tiles.openfreemap.org/styles/dark";

export const GLOBE_INITIAL_VIEW = {
  longitude: 0,
  latitude: 20,
  zoom: 1.5,
};

export const NAV_ITEMS = [
  { href: "/", label: "Globe", icon: "Globe" },
  { href: "/heatmap", label: "Heatmap", icon: "Map" },
  { href: "/timeline", label: "Timeline", icon: "BarChart3" },
  { href: "/tv", label: "TV News", icon: "Tv" },
  { href: "/search", label: "Search", icon: "Search" },
] as const;
