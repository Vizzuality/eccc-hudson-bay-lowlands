import { atom } from "jotai";
import type { SpeciesHexagon } from "@/containers/species/types";

export const speciesListAtom = atom<SpeciesHexagon | null>(null);
