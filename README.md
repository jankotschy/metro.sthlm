# Metro Sthlm

Shows the next Stockholm metro (tunnelbana) departures from the station closest to you.
Data comes from SL's open [Transport API](https://www.trafiklab.se/api/our-apis/sl/transport/) (no key needed).

## How it works

- `src/data/stations.ts` holds all 100 metro stations with their SL site IDs and coordinates, so the
  nearest station is found on the device. Loading a board takes one API request.
- The last board is cached in `localStorage`, so the app shows it straight away on launch while GPS
  and the network catch up.
- Departures refresh every 30 s while the app is open and visible, and right away when you come back to it.
  Countdowns are calculated from SL's `expected` time, so they keep ticking between refreshes.

## Design

The board follows the two most praised transit/travel app designs:

- **Transit**: made to be opened, glanced at and closed. Big "next train" cards per line and
  direction with large countdowns, vivid line colours on a dark background, generous spacing.
- **Flighty** (Apple Design Award): the departure board as the model, one line per train,
  "boringly obvious", and a status line that adapts to the situation (leave now, leave in N min).

Font: [Figtree](https://fonts.google.com/specimen/Figtree).

## Features

- Nearest station, and the time it takes you to reach the platform; trains you can't make are dimmed
- Search every station (accent-insensitive), nearby list, favorite stations ⭐
- Pick a station by hand and tap "Back to nearest" to follow GPS again
- Line filter (All / Green / Red / Blue) at every station with more than one line
- Platform/track, "Kort tåg", cancellations and station notices
- Pull to refresh, skeleton loading and animated list updates (View Transitions)
- Can be installed on the home screen (web app manifest, safe-area aware)

## Time to the platform

SL publishes no walking times inside stations (its GTFS data has no `pathways.txt`), so the app
estimates them in `src/lib/walk.ts`:

1. **Street walk** to the *nearest entrance* (entrances from OpenStreetMap, `railway=subway_entrance`,
   © OpenStreetMap contributors, ODbL), with a 25 % detour factor.
2. **Inside the station**: 1 min for gates/stairs/platform, plus escalator time from the platform depth
   (≈ 20 m of height per minute). Depths and station types come from Wikipedia; some are estimates (see
   `src/data/access.ts`). Interchanges can differ per line, e.g. the blue line at T-Centralen is deeper.
3. **Your settings**: walking pace (relaxed / normal / brisk) and a ± minute adjustment per station.

Tap the "Leave in …" line to see the breakdown and adjust it.

## Develop

```sh
pnpm install
pnpm dev
```

If the station list ever changes (new stations open), regenerate `src/data/stations.ts` from
`/v1/stop-points` (stop areas of type `METROSTN`) and check each site ID against `/v1/sites/{id}/departures`.
