# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).
Releases are tagged `rc-vX.Y.Z` and deploy to staging (see [Deployment](docs/DEPLOYMENT.md#releasing-to-staging)).

## [Unreleased]

### Added

- API: `GET /species` returns species common names and GBIF keys, and `GET /species/images/{key}.webp` serves photo thumbnails (the photos are not added yet, so `image` is null)
- GBIF Species Richness: the map tooltip shows the number of species and a bar per kingdom, and "View all" opens a searchable list of the species in the hexagon, which is outlined on the map; during an analysis the list opens in the Datasets panel, beside the results

### Changed

- GBIF Species Richness layer: titled "Species Richness", with "min" and "max" legend labels, to match the Figma design

### Fixed

- Map tooltip no longer runs off the side of the screen on phones
- Tapping the map on a touch screen opens the tooltip, for every layer

## [0.8.0] - 2026-12-17

### Changed

- Map tooltip restyled to the Figma design; it stays on screen and no longer opens under the sidebar
- Data processing: GBIF richness layer processed per zoom level and IUCN category, Key Biodiversity Areas added to the vectors notebook, and the mining claims download URL updated

### Fixed

- Long words in the dataset dialog wrap instead of scrolling sideways

### Removed

- Unused carousel component and the embla-carousel-react dependency

### Security

- Client: upgraded vite to 8.1.7, cross-spawn to 7.1.2 and transitive semver to 6.3.2 and 7.8.6 to fix published advisories
- Data processing: upgraded filelock to 4.6.1 to fix published advisories

## [0.7.1] - 2026-11-17

### Security

- Client: upgraded next to 16.4.6 to fix a published advisory

## [0.7.0] - 2026-11-16

### Added

- Welcome card for first-time visitors, replacing the mobile intro modal
- Map tour on desktop and mobile, started from the welcome card or a new Help button
- Analysis tour of the insights panel on desktop, with a nudge beside the Help button
- Raster pixel value in the map popup on click
- Sidebar search also matches layer titles
- Info button on dataset rows that opens the dataset dialog, replacing the data sources link

### Changed

- The map opens with Carbon Storage when no layers are selected
- Dataset rows show active layers as a count, such as "1 / 2 layers"
- Mushkegowuk Territory is drawn above the basemap mask and pinned to the top of the legend
- Flood susceptibility uses the 2000–2023 dataset
- Mushkegowuk territory descriptions updated; source names removed from Indigenous Lands dataset titles
- Layer `config` is required by the API and the seed; deployed databases need a manual `ALTER` to make `layers.config` `NOT NULL`

### Fixed

- Opening an analysis no longer makes the map jump or leaves the area off-centre
- Closing an analysis keeps the layers, layer settings and basemap
- Indigenous Lands showed 2 of its 6 layers on first load
- Polygon drawing restarts after the drawn shape is cleared
- Transparent pixels in choropleth raster layers such as Carbon Storage and Peat Depth
- Mobile: switcher labels stay in place, and the drawing instructions use the app font

### Security

- Client: upgraded follow-redirects to 1.16.2 and decode-uri-component to 0.5.1 to fix published advisories
- API: upgraded dnspython to 2.9.2 to fix published advisories
- Data processing: upgraded tornado to 6.6.1 to fix published advisories

## [0.6.0] - 2026-10-27

### Added

- Mobile menu with Map, Resources and Analysis links and an EN/FR toggle; system back closes it

### Changed

- Analysis is listed last in the navigation on desktop too
- Node upgraded to 24.22.1

### Security

- Data processing: upgraded filelock to 4.2.4 to fix published advisories

## [0.5.0] - 2026-10-26

Tagged without a version bump or changelog entry; recorded here afterwards.

### Added

- Indigenous Lands category (renamed from Indigenous Value) with First Nations, Aboriginal Lands, Modern Treaties and Historic Treaties layers
- Data tab in the mobile analysis bottom bar
- Round + button that starts a mobile analysis and grows into Cancel

### Security

- Client: upgraded Next.js to 16.4.3, undici to 7.30.1 and pinned zod to 4.6.7 to fix published advisories

## [0.4.1] - 2026-10-22

Tagged without a version bump or changelog entry; recorded here afterwards.

### Security

- Client: upgraded vite, vitest and follow-redirects, and removed tsc-alias from e2e, to fix published advisories
- API and data processing: upgraded pillow to 13.0.0 and certifi to 2026.10.19 to fix published advisories

## [0.4.0] - 2026-10-14

### Added

- Mobile layout below 1024px: Data view, map controls and legend sheet, analysis drawing, analysis results and an intro modal
- Download widget data as CSV from the widget card menu
- Multi-layer carousel in the map tooltip
- Detection of unsupported coordinate reference systems on geometry upload
- Close button on shared analyses; the logo now links home
- Tile icon tilts while drawing a geometry
- Treemap labels wrap across two lines

### Changed

- The indigenous territories layer is no longer shown by default
- Analysis widgets fit the narrower sidebar
- Snow dynamics: End of Snow axis narrowed to April–July, legend ranges based on the rasters and snow end labelled by month

### Fixed

- App height follows the dynamic viewport on mobile browsers
- Mobile drawing starts on a touch tap
- Histogram Y-axis labels are no longer clipped; histogram CSV rows include units
- Water dynamics and flood susceptibility donuts use the analysis response
- Analysis area errors distinguish below-minimum from above-maximum
- Raster values outside the colormap range are clamped
- Ecosystem widget colours come from the layer colormap, and the dominant class shows its category label
- CRS identifiers are stored without a URL scheme
- Legend trigger is translated and keeps its accessible name when open

### Security

- API 500 responses no longer include exception text
- Client: upgraded Next.js to 16.3.8, axios to 1.20.0, vite, vitest and concurrently, and refreshed transitive packages (sharp, undici, postcss, nanoid, browserslist, fflate, and others) to fix published advisories
- API: upgraded fastapi (starlette), cryptography, requests, python-multipart, werkzeug, click, urllib3, msgpack and other packages to fix published advisories
- Data processing: upgraded pip, tornado, requests, idna and pygments to fix published advisories

## [0.3.2] - 2026-05-26

Tagged as `rc-v3.1.0` by mistake. Dismissible beta banner, zoom to the selected area, AOI size returned by the analysis, and percentage values in downloaded chart legends.

## [0.3.1] - 2026-05-20

Tagged as both `rc-v3.0.1` (2026-05-19, by mistake) and `rc-v0.3.1`. Map click popup lists all overlapping polygons; translation corrections; nginx pinned to 1.30.1.

## [0.3.0] - 2026-05-19

Shareable analysis links, HBL study-area mask during upload, and legend colours in the feature popup.

## [0.2.0] - 2026-04-24

Full French translation, all user-facing strings extracted to translation files, and visible tooltips on map controls.

## [0.1.3] - 2026-03-22

Minor fixes.

## [0.1.1] - 2026-03-22

Tagged as `rc-v.0.1.1`. Indigenous territories vector layer and inferred styles for vector layers without a config.

## [0.1.0] - 2026-03-13

Tagged as `rc-v.0.1.0`. First release: category, dataset and layer endpoints, database seeding, COG tile serving from a private S3 bucket, and the map client.

[0.4.0]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v3.1.0...rc-v0.4.0
[0.3.2]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v0.3.1...rc-v3.1.0
[0.3.1]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v0.3.0...rc-v0.3.1
[0.3.0]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v0.2.0...rc-v0.3.0
[0.2.0]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v0.1.3...rc-v0.2.0
[0.1.3]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v.0.1.1...rc-v0.1.3
[0.1.1]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/compare/rc-v.0.1.0...rc-v.0.1.1
[0.1.0]: https://github.com/Vizzuality/eccc-hudson-bay-lowlands/releases/tag/rc-v.0.1.0
