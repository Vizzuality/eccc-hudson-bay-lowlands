"use client";

import { useQuery } from "@tanstack/react-query";
import { booleanPointInPolygon, point } from "@turf/turf";
import { useAtom } from "jotai";
import { type FC, Fragment, useCallback, useEffect, useMemo } from "react";
import { useMap } from "react-map-gl/mapbox";
import {
  MapStatus,
  useLayerIds,
  useMapStatus,
  useSyncLayersSettings,
} from "@/app/[locale]/url-store";
import {
  type InteractiveLayerEntry,
  interactiveLayerAtom,
} from "@/containers/map/store";
import RasterPointTooltip from "@/containers/map/tooltip/components/raster-point";
import SpeciesRichnessTooltip from "@/containers/map/tooltip/components/species-richness";
import { onMapTap } from "@/containers/map/tooltip/on-map-tap";
import MapPopup from "@/containers/map/tooltip/popup";
import MapPopupItem from "@/containers/map/tooltip/popup/item";
import TooltipRow from "@/containers/map/tooltip/row";
import {
  featureAt,
  isCompactEntry,
  orderEntries,
  rasterEntriesAt,
} from "@/containers/map/tooltip/utils";
import { speciesListAtom } from "@/containers/species/store";
import { useCloseSpeciesList } from "@/containers/species/use-close-species-list";
import { parseHexagon } from "@/containers/species/utils";
import { useHblAreaRaw } from "@/hooks/use-hbl-area";
import { useApiTranslation } from "@/i18n/api-translation";
import { API } from "@/lib/api";
import { getLayersConfig } from "@/lib/api/config";
import { queryKeys } from "@/lib/query-keys";
import type {
  InteractionConfig,
  LayerConfig,
  LayersResponse,
  Translatable,
} from "@/types";

const HBL_RESTRICTED_LAYER_ID = "indigenous-territories-fill";

interface StyleMeta {
  dataLayerId: string;
  interactionConfig: InteractionConfig;
  layerTitle: Translatable;
  legendConfig: LayerConfig["legend_config"] | undefined;
  interactionFormats: LayerConfig["interaction_formats"];
}

function extractFeatureProperties(
  feature: mapboxgl.MapboxGeoJSONFeature,
  keys: string[],
): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  for (const key of keys) {
    properties[key] = feature.properties?.[key] ?? null;
  }
  return properties;
}

const MapTooltip = () => {
  const { current: map } = useMap();
  const { layerIds } = useLayerIds();
  const { mapStatus } = useMapStatus();
  const { layersSettings } = useSyncLayersSettings();
  const [interactiveLayer, setInteractiveLayer] = useAtom(interactiveLayerAtom);
  const [speciesList, setSpeciesList] = useAtom(speciesListAtom);
  const isSpeciesListOpen = speciesList !== null;
  useCloseSpeciesList();
  const { getTranslation } = useApiTranslation();
  const { data: hblArea } = useHblAreaRaw();

  const { data: layers } = useQuery({
    queryKey: queryKeys.layers.all.queryKey,
    queryFn: () => API<LayersResponse>(getLayersConfig),
    select: (data) => data.data,
  });

  const { mapboxLayerIds, mapboxIdToMeta } = useMemo(() => {
    const ids: string[] = [];
    const metaMap = new Map<string, StyleMeta>();

    if (!layers) return { mapboxLayerIds: ids, mapboxIdToMeta: metaMap };

    for (const layer of layers) {
      if (!layerIds.includes(layer.id) || !layer.config.interaction_config) {
        continue;
      }

      const meta: StyleMeta = {
        dataLayerId: layer.id,
        interactionConfig: layer.config.interaction_config,
        layerTitle: layer.metadata.title,
        legendConfig: layer.config.legend_config,
        interactionFormats: layer.config.interaction_formats,
      };
      const styles = layer.config.styles;

      if (styles.length > 0) {
        for (let i = 0; i < styles.length; i++) {
          const styleId =
            styles[i].id ?? (i === 0 ? layer.id : `${layer.id}-${i}`);
          ids.push(styleId);
          metaMap.set(styleId, meta);
        }
      } else {
        ids.push(layer.id);
        metaMap.set(layer.id, meta);
      }
    }

    return { mapboxLayerIds: ids, mapboxIdToMeta: metaMap };
  }, [layers, layerIds]);

  const rasterLayers = useMemo(
    () =>
      layers?.filter(
        (layer) =>
          layerIds.includes(layer.id) &&
          layer.format === "raster" &&
          !!layer.path,
      ) ?? [],
    [layers, layerIds],
  );

  const handleClick = useCallback(
    (e: mapboxgl.MapMouseEvent | mapboxgl.MapTouchEvent) => {
      if (
        !map ||
        (mapboxLayerIds.length === 0 && rasterLayers.length === 0) ||
        mapStatus === MapStatus.upload
      )
        return;

      const bbox: [mapboxgl.PointLike, mapboxgl.PointLike] = [
        [e.point.x - 5, e.point.y - 5],
        [e.point.x + 5, e.point.y + 5],
      ];

      const features =
        mapboxLayerIds.length > 0
          ? map.queryRenderedFeatures(bbox, { layers: mapboxLayerIds })
          : [];

      const clickPoint = point([e.lngLat.lng, e.lngLat.lat]);

      const grouped = new Map<string, mapboxgl.MapboxGeoJSONFeature[]>();
      for (const f of features) {
        const id = f.layer?.id;
        if (!id) continue;
        if (!grouped.has(id)) grouped.set(id, []);
        grouped.get(id)?.push(f);
      }

      const layerEntries: InteractiveLayerEntry[] = [];

      for (const [styleId, styleFeatures] of grouped) {
        const meta = mapboxIdToMeta.get(styleId);
        if (!meta) continue;

        if (styleId === HBL_RESTRICTED_LAYER_ID && hblArea) {
          if (!booleanPointInPolygon(clickPoint, hblArea)) continue;
        }

        const { interactionConfig } = meta;
        const isSpeciesRichness = interactionConfig.type === "species-richness";
        const clickedFeature = isSpeciesRichness
          ? featureAt(styleFeatures, clickPoint)
          : styleFeatures[0];

        if (isSpeciesListOpen && isSpeciesRichness) {
          setSpeciesList(
            parseHexagon(clickedFeature.properties ?? {}, {
              dataLayerId: meta.dataLayerId,
              styleId,
            }),
          );
          continue;
        }

        const legendItems =
          meta.legendConfig?.type === "basic" ? meta.legendConfig.items : null;

        let featureList: { properties: Record<string, unknown> }[];

        if (interactionConfig.multi && interactionConfig.dedup_key) {
          const seen = new Set<unknown>();
          featureList = [];
          for (const f of styleFeatures) {
            const dedupValue = f.properties?.[interactionConfig.dedup_key];
            if (seen.has(dedupValue)) continue;
            seen.add(dedupValue);
            featureList.push({
              properties: extractFeatureProperties(f, interactionConfig.keys),
            });
          }
        } else {
          featureList = [
            {
              properties: extractFeatureProperties(
                clickedFeature,
                interactionConfig.keys,
              ),
            },
          ];
        }

        layerEntries.push({
          layerId: styleId,
          dataLayerId: meta.dataLayerId,
          layerTitle: meta.layerTitle,
          legendItems,
          type: interactionConfig.type,
          features: featureList,
          formats: meta.interactionFormats ?? null,
        });
      }

      layerEntries.push(
        ...rasterEntriesAt(rasterLayers, layersSettings, clickPoint, hblArea),
      );

      if (layerEntries.length === 0) {
        setInteractiveLayer(null);
        return;
      }

      setInteractiveLayer({
        longitude: e.lngLat.lng,
        latitude: e.lngLat.lat,
        layers: layerEntries,
      });
    },
    [
      map,
      mapboxLayerIds,
      mapboxIdToMeta,
      rasterLayers,
      layersSettings,
      setInteractiveLayer,
      mapStatus,
      hblArea,
      isSpeciesListOpen,
      setSpeciesList,
    ],
  );

  const handleMouseEnter = useCallback(() => {
    if (map && mapStatus !== MapStatus.upload)
      map.getCanvas().style.cursor = "pointer";
  }, [map, mapStatus]);

  const handleMouseLeave = useCallback(() => {
    if (map && mapStatus !== MapStatus.upload)
      map.getCanvas().style.cursor = "";
  }, [map, mapStatus]);

  const handleRestrictedMouseMove = useCallback(
    (e: mapboxgl.MapLayerMouseEvent) => {
      if (!map || mapStatus === MapStatus.upload) return;
      if (
        hblArea &&
        booleanPointInPolygon(point([e.lngLat.lng, e.lngLat.lat]), hblArea)
      ) {
        map.getCanvas().style.cursor = "pointer";
      } else {
        map.getCanvas().style.cursor = "";
      }
    },
    [map, mapStatus, hblArea],
  );

  useEffect(() => {
    if (!map || (mapboxLayerIds.length === 0 && rasterLayers.length === 0))
      return;

    map.on("click", handleClick);
    const offMapTap = onMapTap(map, handleClick);
    for (const id of mapboxLayerIds) {
      if (id === HBL_RESTRICTED_LAYER_ID) {
        map.on("mousemove", id, handleRestrictedMouseMove);
      } else {
        map.on("mouseenter", id, handleMouseEnter);
      }
      map.on("mouseleave", id, handleMouseLeave);
    }
    return () => {
      map.off("click", handleClick);
      offMapTap();
      for (const id of mapboxLayerIds) {
        if (id === HBL_RESTRICTED_LAYER_ID) {
          map.off("mousemove", id, handleRestrictedMouseMove);
        } else {
          map.off("mouseenter", id, handleMouseEnter);
        }
        map.off("mouseleave", id, handleMouseLeave);
      }
    };
  }, [
    map,
    mapboxLayerIds,
    rasterLayers,
    handleClick,
    handleMouseEnter,
    handleMouseLeave,
    handleRestrictedMouseMove,
  ]);

  useEffect(() => {
    if (mapStatus === MapStatus.upload) {
      setInteractiveLayer(null);
    }
  }, [mapStatus, setInteractiveLayer]);

  useEffect(() => {
    if (!interactiveLayer) return;
    const remaining = interactiveLayer.layers.filter((l) => {
      const active =
        l.type === "raster-point"
          ? rasterLayers.some((r) => r.id === l.layerId)
          : mapboxLayerIds.includes(l.layerId);
      if (!active) return false;
      const visibility =
        (layersSettings?.[l.dataLayerId]?.visibility as boolean) ?? true;
      return visibility;
    });
    if (remaining.length === 0) {
      setInteractiveLayer(null);
    } else if (remaining.length !== interactiveLayer.layers.length) {
      setInteractiveLayer({
        ...interactiveLayer,
        layers: remaining,
      });
    }
  }, [
    interactiveLayer,
    mapboxLayerIds,
    rasterLayers,
    layersSettings,
    setInteractiveLayer,
  ]);

  if (!interactiveLayer) return null;

  const { layers: interactiveLayers } = interactiveLayer;

  if (interactiveLayers.length === 1) {
    const layer = interactiveLayers[0];
    return (
      <MapPopup
        key={`${layer.layerId}-${interactiveLayer.longitude}-${interactiveLayer.latitude}`}
        longitude={interactiveLayer.longitude}
        latitude={interactiveLayer.latitude}
        onClose={() => setInteractiveLayer(null)}
        title={getTranslation(layer.layerTitle)}
      >
        <LayerEntryContent
          layer={layer}
          longitude={interactiveLayer.longitude}
          latitude={interactiveLayer.latitude}
        />
      </MapPopup>
    );
  }

  return (
    <MapPopup
      key={`multi-${interactiveLayer.longitude}-${interactiveLayer.latitude}`}
      longitude={interactiveLayer.longitude}
      latitude={interactiveLayer.latitude}
      onClose={() => setInteractiveLayer(null)}
    >
      <MultiLayerList
        layers={interactiveLayers}
        longitude={interactiveLayer.longitude}
        latitude={interactiveLayer.latitude}
      />
    </MapPopup>
  );
};

const LayerEntryContent: FC<{
  layer: InteractiveLayerEntry;
  longitude: number;
  latitude: number;
}> = ({ layer, longitude, latitude }) => {
  if (layer.type === "raster-point") {
    return (
      <RasterPointTooltip
        path={layer.path}
        unit={layer.unit}
        categories={layer.categories}
        legendItems={layer.legendItems}
        longitude={longitude}
        latitude={latitude}
      />
    );
  }

  if (layer.type === "species-richness") {
    return (
      <SpeciesRichnessTooltip
        hexagon={parseHexagon(layer.features[0].properties, {
          dataLayerId: layer.dataLayerId,
          styleId: layer.layerId,
        })}
      />
    );
  }

  return (
    <MapPopupItem
      type={layer.type}
      features={layer.features}
      legendItems={layer.legendItems}
      formats={layer.formats}
    />
  );
};

const MultiLayerList: FC<{
  layers: InteractiveLayerEntry[];
  longitude: number;
  latitude: number;
}> = ({ layers, longitude, latitude }) => {
  const { getTranslation } = useApiTranslation();

  return (
    <div className="flex flex-col gap-3">
      {orderEntries(layers).map((layer, index) => {
        const title = getTranslation(layer.layerTitle);
        const content = (
          <LayerEntryContent
            layer={layer}
            longitude={longitude}
            latitude={latitude}
          />
        );

        return (
          <Fragment key={layer.layerId}>
            {index > 0 && (
              <div
                aria-hidden="true"
                className="h-px bg-linear-to-r from-[#1a253d1a] to-[#4563a31a]"
              />
            )}
            {isCompactEntry(layer) ? (
              <TooltipRow title={title}>{content}</TooltipRow>
            ) : (
              <div className="space-y-1.5">
                <h3 className="text-sm font-bold leading-6">{title}</h3>
                {content}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
};

export default MapTooltip;
