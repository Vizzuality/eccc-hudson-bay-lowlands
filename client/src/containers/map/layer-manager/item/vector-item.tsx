"use client";

import { useAtomValue } from "jotai";
import { Layer as RMLayer, Source as RMSource } from "react-map-gl/mapbox";
import { getVectorLayerConfig } from "@/containers/map/layer-manager/item/utils";
import { speciesListAtom } from "@/containers/species/store";
import { getActiveHexagonLayer } from "@/containers/species/utils";
import type { LayerConfig } from "@/types";

interface VectorLayerManagerItemProps {
  id: string;
  path: string;
  settings: Record<string, unknown>;
  config: LayerConfig;
  beforeId?: string;
}

const VectorLayerManagerItem = ({
  id,
  path,
  settings,
  config,
  beforeId,
}: VectorLayerManagerItemProps) => {
  const { source, styles } = getVectorLayerConfig({ path, settings, config });
  const speciesList = useAtomValue(speciesListAtom);
  const activeHexagon = getActiveHexagonLayer(speciesList, id, styles);

  return (
    <RMSource id={`${id}-source`} key={`${id}-source`} {...source}>
      {styles.map((style, i) => {
        const styleId = style.id ?? (i === 0 ? id.toString() : `${id}-${i}`);
        return (
          <RMLayer {...style} key={styleId} id={styleId} beforeId={beforeId} />
        );
      })}
      {activeHexagon && <RMLayer {...activeHexagon} beforeId={beforeId} />}
    </RMSource>
  );
};

export default VectorLayerManagerItem;
