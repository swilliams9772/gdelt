// ─── GEO API Types ───

export interface GeoFeatureProperties {
  name: string;
  url: string;
  urltone: number;
  urlpubtone: number;
  urlsocialimage: string;
  urllang: string;
  urlsourcecountry: string;
  urlsourcelang: string;
  domain: string;
  sharingimage: string;
  count: number;
}

export interface GeoFeature {
  type: "Feature";
  geometry: {
    type: "Point";
    coordinates: [number, number];
  };
  properties: GeoFeatureProperties;
}

export interface GeoResponse {
  type: "FeatureCollection";
  features: GeoFeature[];
}

export type GeoMode =
  | "PointData"
  | "PointHeatmap"
  | "Country"
  | "ADM1"
  | "ImagePointData"
  | "ImagePointHeatmap";

export interface GeoQueryParams {
  query: string;
  mode?: GeoMode;
  format?: "GeoJSON" | "html";
  timespan?: number;
  maxpoints?: number;
  geores?: 0 | 1 | 2;
  sort?: "date" | "toneDesc" | "toneAsc";
  sourcecountry?: string;
  sourcelang?: string;
}

// ─── DOC API Types ───

export interface DocArticle {
  url: string;
  url_mobile: string;
  title: string;
  seendate: string;
  socialimage: string;
  domain: string;
  language: string;
  sourcecountry: string;
  tone: number;
}

export interface DocArticleListResponse {
  articles: DocArticle[];
}

export interface TimelineDataPoint {
  date: string;
  value: number;
}

export interface TimelineSeriesItem {
  series: { date: string; value: number }[];
}

export interface TimelineVolResponse {
  timeline: TimelineSeriesItem[];
}

export interface TimelineToneResponse {
  timeline: {
    series: { date: string; value: number }[];
  }[];
}

export interface TimelineSourceCountryItem {
  statistic: string;
  data: TimelineSeriesItem[];
}

export interface ToneChartItem {
  bin: number;
  count: number;
}

export type DocMode =
  | "ArtList"
  | "TimelineVol"
  | "TimelineVolInfo"
  | "TimelineTone"
  | "TimelineLang"
  | "TimelineSourceCountry"
  | "ToneChart"
  | "WordCloudNative"
  | "WordCloudImageTags"
  | "WordCloudImageWebTags";

export interface DocQueryParams {
  query: string;
  mode?: DocMode;
  format?: "json" | "html";
  timespan?: string;
  startdatetime?: string;
  enddatetime?: string;
  maxrecords?: number;
  sourcelang?: string;
  sourcecountry?: string;
  theme?: string;
  domain?: string;
  sort?: "DateDesc" | "DateAsc" | "ToneDesc" | "ToneAsc" | "HybridRel";
  trans?: string;
}

// ─── TV API Types ───

export interface TVTimelineDataPoint {
  date: string;
  station: string;
  value: number;
  normalized?: number;
}

export interface TVStationData {
  station: string;
  value: number;
  clip_url?: string;
}

export interface TVQueryParams {
  query: string;
  mode?: "TimelineVol" | "TimelineVolNorm" | "StationChart" | "WordCloud";
  format?: "html" | "csv" | "json";
  datanorm?: "perc" | "raw";
  timelinesmooth?: number;
  last24?: "yes" | "no";
  datacomb?: "sep" | "combined";
  timezoom?: "yes" | "no";
  startdatetime?: string;
  enddatetime?: string;
}

// ─── Shared Types ───

export type EventCategory =
  | "conflict_security"
  | "politics_governance"
  | "crime_justice"
  | "economy_business"
  | "science_health"
  | "disaster_emergency"
  | "society_culture"
  | "technology";

export interface AppFilters {
  query: string;
  category?: EventCategory;
  timespan: number;
  sourcelang?: string;
  sourcecountry?: string;
  sort?: string;
}

export interface ArcData {
  source: [number, number];
  target: [number, number];
  sourceCountry: string;
  targetCountry: string;
  count: number;
  tone: number;
}

export interface WordCloudWord {
  text: string;
  value: number;
}
