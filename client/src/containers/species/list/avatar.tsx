import { LeafIcon, MicroscopeIcon, PawPrintIcon } from "lucide-react";
import type { ComponentType, FC } from "react";
import MushroomIcon from "@/components/icons/mushroom";
import type { Kingdom } from "@/containers/species/types";

const KINGDOM_ICONS: Record<Kingdom, ComponentType<{ className?: string }>> = {
  animalia: PawPrintIcon,
  plantae: LeafIcon,
  fungi: MushroomIcon,
  chromista: MicroscopeIcon,
  bacillati: MicroscopeIcon,
};

const SpeciesAvatar: FC<{ kingdom: Kingdom }> = ({ kingdom }) => {
  const Icon = KINGDOM_ICONS[kingdom];

  return (
    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-emerald-50">
      <Icon className="size-5" />
    </div>
  );
};

export default SpeciesAvatar;
