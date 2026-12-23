import type { LayerProps } from "react-map-gl/mapbox";

export type Translatable = Record<string, string>;

export interface ApiResponse<T> {
  data: T[];
  total: number;
}

export interface Category {
  id: number;
  metadata: {
    title: Translatable;
  };
}

export interface NormalizedCategory {
  id: number;
  name: string;
}

export interface CategorySelectorItem extends NormalizedCategory {
  layerCount: number;
}

export type CategoryResponse = ApiResponse<Category>;

interface DatasetMetadata<T> {
  title: T;
  description: T;
  source: T;
  citation: T;
}

interface BaseDataset<T> {
  id: number;
  metadata: DatasetMetadata<T>;
  category_id: number;
  layers?: Layer[];
}

export interface LayerMetadata {
  title: Translatable;
  description: Translatable;
}

export interface LayerCategory {
  value: number;
  label: Translatable;
}

export interface LegendItem {
  value: number;
  color: string | null;
  "fill-color"?: string;
  "fill-outline-color"?: string;
  "line-dasharray"?: [number, number];
  "line-width"?: number;
  label: Translatable;
}
export interface InteractionKeyFormat {
  style: "unit" | "percent";
  unit?: string | null;
  maximum_fraction_digits?: number | null;
}

export interface InteractionConfig {
  keys: string[];
  type:
    | "feature-value"
    | "feature-detail"
    | "feature-properties"
    | "species-richness";
  event: "click";
  multi?: boolean;
  dedup_key?: string;
}

export interface LayerConfig {
  colormap: [number, string][] | Record<string, string>;
  styles: LayerProps[];
  params_config: {
    key: string;
    default: unknown;
  }[];
  legend_config: {
    type: "gradient" | "basic";
    items: LegendItem[];
  };
  interaction_config?: InteractionConfig;
  interaction_formats?: Record<string, InteractionKeyFormat>;
  above_mask?: boolean;
}

export interface Layer {
  id: string;
  format: string;
  type: string;
  path: string;
  unit: string;
  categories: LayerCategory[] | null;
  metadata: LayerMetadata;
  dataset_id: number;
  config: LayerConfig;
}

export interface CogPointResponse {
  coordinates: number[];
  values: (number | null)[];
  band_names: string[];
}

export type LayersResponse = ApiResponse<Layer>;
export type LayerResponse = Layer;

export interface Dataset extends BaseDataset<Translatable> {}

export interface NormalizedDataset extends BaseDataset<string> {}

export type DatasetResponse = ApiResponse<Dataset>;

export interface TileInfoResponse {
  tilejson: string;
  version: string;
  scheme: string;
  tiles: string[];
  minzoom: number;
  maxzoom: number;
  bounds: [number, number, number, number];
  center: number[];
}

export type { AnalysisResult as AnalysisResponse } from "@/containers/analysis/types";

export interface SharedAnalysisResponse {
  id: string;
  analysis: import("@/containers/analysis/types").AnalysisResult;
  geojson: unknown;
  created_at: string;
}

export interface SpeciesInfo {
  name: { en: string | null; fr: string | null };
  gbif_key: number | null;
}

export type SpeciesResponse = Record<string, SpeciesInfo>;
