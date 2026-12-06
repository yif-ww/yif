## Item

13 — community-member-map. An opt-in diaspora map at city level, and a public page with counts by country.

## Source

`docs/community/YIF Community PRD.md` §4.8, `docs/community/YIF Community Architecture.md` §3 (`User.lat`, `lng`, `showOnMap`).

## Goal

Members who opt in appear on a world map at city level. Signed-in members can open a city to see who is there. The public page shows only how many members are in each country. No map tiles, no API keys, no exact addresses.

## Approach

1. **Places data**: the website's `lib/countries+states+cities.json` has names but no coordinates. Add coordinates from **GeoNames `cities15000`** (CC BY 4.0) with a script `scripts/build-places.ts` that writes `data/places.json` (country ISO2, state, city, lat and lng rounded to 2 decimals), plus country centroids for fallback. Commit the generated JSON, not the raw download. Credit GeoNames on `/credits`.
2. **Location picker** in onboarding and settings: country, then state, then city (searchable), using the same data. Saving looks up the coordinates (city, else state's largest city, else country centroid) and stores them on `User`. `showOnMap` stays off until the member ticks "Show me on the YIF diaspora map".
3. **Map rendering**: server-rendered SVG with `d3-geo` (`geoEqualEarth`) and `world-atlas` 110m TopoJSON through `topojson-client`. Dots are clustered by rounded coordinates and sized by count, in gold on a navy and cream map. A small client component handles hover and selection only.
4. **Member map** `/app/map`: click a dot to see the opted-in members there (name, avatar, level, chapter) with links to profiles; filter by chapter; a list view for screen readers and keyboard users with the same data.
5. **Public map** `/map`: the same SVG with country shading only, plus a table of countries and counts (a `<table>` helps answer engines), with the headline "YIF members in N countries". No names and no city dots. Cache it for an hour.
6. **Privacy**: never send coordinates of members who have not opted in to the client; never more precise than 2 decimals; opting out removes them at once; account deletion clears location (item 08's endpoint).
7. **Tests**: unit tests for the coordinate lookup fallbacks and clustering; an integration test that the public endpoint never returns names.

## Files likely touched

`scripts/build-places.ts` (new), `data/places.json` (new), `lib/places.ts` (new), `components/map/*` (new), `app/app/map/**` (new), `app/map/page.tsx` (new), `app/credits/page.tsx` (new), onboarding and settings forms, `package.json` (`d3-geo`, `topojson-client`, `world-atlas`).

## Out of scope

Live location, member-to-member distance, map tiles.

## Definition of done

- [ ] An opted-in member in Leeds shows as a dot near Leeds; opting out removes it.
- [ ] `/map` shows countries and counts only (checked in the HTML source).
- [ ] The list view gives the same information as the map.
- [ ] Tests, `pnpm lint` and `pnpm build` pass; the map is readable at 390 px.
