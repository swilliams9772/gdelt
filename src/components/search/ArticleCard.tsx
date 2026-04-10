"use client";

import { ExternalLink } from "lucide-react";
import { toneToHex, formatDate, truncate } from "@/lib/utils";

interface Article {
  url: string;
  title: string;
  seendate: string;
  socialimage: string;
  domain: string;
  language: string;
  sourcecountry: string;
  tone: number;
}

interface ArticleCardProps {
  article: Article;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  const toneColor = toneToHex(article.tone);

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block rounded-xl border border-border bg-card hover:bg-card/80 transition-all duration-200 overflow-hidden hover:border-accent/30 hover:shadow-lg hover:shadow-accent/5"
    >
      {article.socialimage && (
        <div className="relative h-36 bg-muted overflow-hidden">
          <img
            src={article.socialimage}
            alt=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
        </div>
      )}
      <div className="p-4">
        <h3 className="text-sm font-medium leading-snug mb-2 line-clamp-2 group-hover:text-accent transition-colors">
          {article.title || "Untitled"}
        </h3>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-medium text-muted-foreground bg-muted/50 px-1.5 py-0.5 rounded">
            {truncate(article.domain, 25)}
          </span>
          {article.sourcecountry && (
            <span className="text-[10px] text-muted-foreground">
              {article.sourcecountry}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: toneColor }}
            />
            <span className="text-[10px] font-mono" style={{ color: toneColor }}>
              {article.tone >= 0 ? "+" : ""}
              {article.tone.toFixed(1)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
            <span>{formatDate(article.seendate)}</span>
            <ExternalLink className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </div>
    </a>
  );
}
