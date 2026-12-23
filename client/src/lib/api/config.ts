import type { AxiosRequestConfig } from "axios";
import type { DatasetFilters } from "@/lib/schema";
import type { AnalysisResponse } from "@/types";

export const getCategoriesConfig: AxiosRequestConfig = {
  url: "/categories",
};

export const ALL_DATASETS_FILTERS = {
  include_layers: true,
  limit: 99,
} as const satisfies DatasetFilters;

export const getDatasetsConfig = (
  params?: DatasetFilters,
): AxiosRequestConfig => ({
  url: "/datasets",
  params: {
    ...params,
  },
});

export const getLayersConfig: AxiosRequestConfig = {
  url: "/layers",
  params: {
    limit: 99,
  },
};

export const getLayerConfig = (id: string): AxiosRequestConfig => ({
  url: `/layers/${id}`,
});

export const getTileJsonConfig = (
  path: string,
  tileMatrixSetId: string = "WebMercatorQuad",
): AxiosRequestConfig => ({
  url: `/cog/${tileMatrixSetId}/tilejson.json?url=${path}`,
});

export const getCogPointConfig = (
  path: string,
  longitude: number,
  latitude: number,
): AxiosRequestConfig => ({
  url: `/cog/point/${longitude},${latitude}`,
  params: { url: path },
});

export const getSpeciesConfig = (keys: string[]): AxiosRequestConfig => ({
  url: "/species",
  params: { keys: keys.join(",") },
});

export const getHblAreaConfig: AxiosRequestConfig = {
  url: "/hbl-area",
};

export const postAnalysisConfig = (
  geometry: GeoJSON.Feature | GeoJSON.FeatureCollection,
): AxiosRequestConfig => ({
  url: "/analysis/v2",
  method: "POST",
  data: geometry,
});

export const shareAnalysisConfig = (
  analysis: AnalysisResponse,
  geojson: GeoJSON.Feature | GeoJSON.FeatureCollection,
): AxiosRequestConfig => ({
  url: "/analysis/v2/share",
  method: "POST",
  data: { analysis, geojson },
});

export const getSharedAnalysisConfig = (id: string): AxiosRequestConfig => ({
  url: `/analysis/v2/share/${id}`,
  method: "GET",
});
