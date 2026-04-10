"use client";

import { useState, useMemo, useCallback } from "react";
import DeckGL from "@deck.gl/react";
import { _GlobeView as DeckGlobeView } from "@deck.gl/core";
import { ScatterplotLayer, ArcLayer } from "@deck.gl/layers";
import type { GeoFeature, ArcData } from "@/lib/gdelt/types";
import { toneToColor } from "@/lib/utils";

const INITIAL_VIEW_STATE = {
  longitude: 0,
  latitude: 20,
  zoom: 1.2,
  maxZoom: 12,
  minZoom: 0.5,
};

interface GlobeViewProps {
  features: GeoFeature[];
  arcs: ArcData[];
  onFeatureClick?: (feature: GeoFeature) => void;
}

export default function GlobeViewComponent({ features, arcs, onFeatureClick }: GlobeViewProps) {
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const [hovered, setHovered] = useState<GeoFeature | null>(null);

  const scatterLayer = useMemo(
    () =>
      new ScatterplotLayer<GeoFeature>({
        id: "events-scatter",
        data: features,
        getPosition: (d) => d.geometry.coordinates as [number, number],
        getFillColor: (d) => toneToColor(d.properties.urltone),
        getRadius: (d) => Math.max(30000, Math.min(d.properties.count * 15000, 200000)),
        radiusMinPixels: 3,
        radiusMaxPixels: 30,
        opacity: 0.8,
        pickable: true,
        antialiasing: true,
        onClick: ({ object }) => {
          if (object && onFeatureClick) onFeatureClick(object);
        },
        onHover: ({ object }) => setHovered(object || null),
        updateTriggers: {
          getPosition: features.length,
          getFillColor: features.length,
        },
      }),
    [features, onFeatureClick]
  );

  const arcLayer = useMemo(
    () =>
      new ArcLayer<ArcData>({
        id: "event-arcs",
        data: arcs,
        getSourcePosition: (d) => d.source,
        getTargetPosition: (d) => d.target,
        getSourceColor: (d) => toneToColor(d.tone),
        getTargetColor: (d) => {
          const c = toneToColor(d.tone);
          return [c[0], c[1], c[2], 100] as [number, number, number, number];
        },
        getWidth: (d) => Math.max(1, Math.min(d.count / 5, 6)),
        greatCircle: true,
        numSegments: 100,
        opacity: 0.5,
        pickable: false,
        updateTriggers: {
          getSourcePosition: arcs.length,
        },
      }),
    [arcs]
  );

  const layers = [scatterLayer, arcLayer];

  const views = new DeckGlobeView({ id: "globe", resolution: 10 });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleViewStateChange = useCallback(({ viewState: vs }: any) => {
    setViewState(vs);
  }, []);

  return (
    <div className="relative w-full h-full" style={{ background: "#0a0a0f" }}>
      <DeckGL
        views={views}
        viewState={viewState}
        onViewStateChange={handleViewStateChange}
        layers={layers}
        controller={true}
        style={{ position: "absolute", inset: "0" }}
        deviceProps={{ type: "webgl" }}
      />

      {hovered && (
        <div className="absolute bottom-4 left-4 glass rounded-xl p-4 max-w-sm animate-fade-in pointer-events-none z-30">
          <h4 className="text-xs font-semibold truncate mb-1">{hovered.properties.name}</h4>
          <p className="text-[10px] text-muted-foreground truncate mb-2">{hovered.properties.domain}</p>
          <div className="flex items-center gap-3 text-[10px]">
            <span className={hovered.properties.urltone < 0 ? "text-red-400" : "text-green-400"}>
              Tone: {hovered.properties.urltone.toFixed(1)}
            </span>
            <span className="text-muted-foreground">
              {hovered.geometry.coordinates[1].toFixed(2)}, {hovered.geometry.coordinates[0].toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
