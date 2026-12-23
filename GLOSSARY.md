# Hudson Bay Lowlands map

A map of data layers for the Hudson Bay Lowlands (HBL) study area, with tools to analyse a drawn or uploaded area.

**HBL study area**:
The Hudson Bay Lowlands boundary the project covers; raster layers are clipped to it.
_Avoid_: working area, HBL area

## Masks

**Basemap mask**:
The permanent dark overlay in the basemap style that dims everything outside the HBL study area, clipping data layers to it.
_Avoid_: mask (alone), HBL mask

**Upload mask**:
The overlay shown while the user draws or uploads an area, marking where a selection is allowed.
_Avoid_: HBL area mask

**Analysis mask**:
The overlay shown during an analysis, dimming everything outside the analysed area.

## Layers

**Above-mask layer**:
A data layer drawn on top of the basemap mask, so it stays visible outside the HBL study area; it is still covered by the upload and analysis masks.
_Avoid_: unclipped layer

**Mushkegowuk Territory**:
The territory of the Mushkegowuk Council, the Indigenous community the project works with; an above-mask layer.

**Key Biodiversity Area (KBA)**:
A published site, Global or National in level, that contributes significantly to the persistence of biodiversity; an above-mask layer, so sites that extend past the HBL study area stay whole.
_Avoid_: candidate KBA (unpublished sites are not shown)

**Default layer**:
The data layer shown when the map opens with no layers chosen; currently Carbon Storage.

**Map tooltip**:
The card that opens where the visitor clicks the map and shows, for each visible layer at that point, its value or its properties.
_Avoid_: popup, map popup

## Species

**Species richness**:
The number of different species recorded in a hexagon, from GBIF occurrence records; it is not the number of records.
_Avoid_: species count, number of observations

**Species list**:
The panel that lists every species recorded in the active hexagon, opened from the map tooltip.
_Avoid_: species panel, species popup

**Active hexagon**:
The hexagon whose species the species list shows, outlined on the map.
_Avoid_: selected hexagon

**Common name**:
A species' everyday name in English or French; many species have none in one or both languages, and the scientific name is shown instead.

**Species record**:
One GBIF occurrence of a species in a hexagon; one species can have many.
_Avoid_: observation, sighting

## Onboarding

**Map tour**:
The guided sequence of steps that points out how to find data, add and control layers, and start an analysis on the map.
_Avoid_: onboarding (alone), tutorial

**Analysis tour**:
The guided sequence of steps that explains the results of an analysis; separate from the map tour.

**Help nudge**:
The pill beside the Help button during an analysis ("Need help with the analysis?") that starts the analysis tour; it stays hidden once the visitor dismisses it or starts the tour.
_Avoid_: help tooltip

**Welcome card**:
The card shown once, on a visitor's first visit to the main map view, that introduces the map and offers to start the map tour.
_Avoid_: intro modal

**Tour step**:
One stop in a tour: a highlighted part of the screen with a card that explains it.

**Spotlight**:
The cut-out in the dimmed screen that marks what the current tour step is about.
_Avoid_: highlight, mask
