"use client";

import { useMemo } from "react";
import DeckGL from "@deck.gl/react";
import { Map } from "react-map-gl/maplibre";
import { HeatmapLayer } from "@deck.gl/aggregation-layers";
import { HexagonLayer } from "@deck.gl/aggregation-layers";
import { ScatterplotLayer } from "@deck.gl/layers";
import type { GeoFeature } from "@/lib/gdelt/types";
import { toneToColor } from "@/lib/utils";
import { MAP_STYLE } from "@/lib/gdelt/constants";
import "maplibre-gl/dist/maplibre-gl.css";

type LayerMode = "heatmap" | "hexagon" | "points";

interface HeatmapViewProps {
  features: GeoFeature[];
  layerMode: LayerMode;
  viewState: {
    longitude: number;
    latitude: number;
    zoom: number;
    pitch: number;
    bearing: number;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onViewStateChange: (vs: any) => void;
}

export default function HeatmapView({ features, layerMode, viewState, onViewStateChange }: HeatmapViewProps) {
  const heatmapLayer = useMemo(
    () =>
      new HeatmapLayer<GeoFeature>({
        id: "heatmap",
        data: features,
        getPosition: (d) => d.geometry.coordinates as [number, number],
        getWeight: (d) => Math.max(1, d.properties.count || 1),
        radiusPixels: 60,
        intensity: 1.2,
        threshold: 0.1,
        colorRange: [
          [65, 182, 196, 100],
          [127, 205, 187, 140],
          [199, 233, 180, 160],
          [255, 255, 204, 180],
          [254, 178, 76, 200],
          [240, 59, 32, 220],
        ],
        visible: layerMode === "heatmap",
        updateTriggers: { getPosition: features.length },
      }),
    [features, layerMode]
  );

  const hexLayer = useMemo(
    () =>
      new HexagonLayer<GeoFeature>({
        id: "hexagon",
        data: features,
        getPosition: (d) => d.geometry.coordinates as [number, number],
        radius: 50000,
        elevationScale: 200,
        extruded: true,
        coverage: 0.88,
        colorRange: [
          [65, 182, 196],
          [127, 205, 187],
          [199, 233, 180],
          [255, 255, 204],
          [254, 178, 76],
          [240, 59, 32],
        ],
        visible: layerMode === "hexagon",
        updateTriggers: { getPosition: features.length },
      }),
    [features, layerMode]
  );

  const pointsLayer = useMemo(
    () =>
      new ScatterplotLayer<GeoFeature>({
        id: "points",
        data: features,
        getPosition: (d) => d.geometry.coordinates as [number, number],
        getFillColor: (d) => toneToColor(d.properties.urltone),
        getRadius: 20000,
        radiusMinPixels: 3,
        radiusMaxPixels: 20,
        opacity: 0.7,
        visible: layerMode === "points",
        pickable: true,
        updateTriggers: { getPosition: features.length },
      }),
    [features, layerMode]
  );

  const layers = [heatmapLayer, hexLayer, pointsLayer];

  return (
    <div className="relative w-full h-full">
      <DeckGL
        viewState={viewState}
        onViewStateChange={onViewStateChange}
        layers={layers}
        controller={true}
        style={{ position: "absolute", inset: "0" }}
        deviceProps={{ type: "webgl" }}
      >
        <Map mapStyle={MAP_STYLE} />
      </DeckGL>
    </div>
  );
}
