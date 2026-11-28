# id-mrt-map — Jakarta MRT station map

**Live demo: <https://imagewize.github.io/id-mrt-map/>** (GitHub Pages, served from this repo) · Repo: <https://github.com/imagewize/id-mrt-map>

An interactive, open-source map of all **13 stations of the Jakarta MRT North–South Line (M1)** — from **Bundaran HI** in Central Jakarta to **Lebak Bulus** in South Jakarta (15.9 km, opened 24 March 2019).

The map is built with **[OpenLayers](https://openlayers.org/)** (vendored locally, MIT) on top of **OpenStreetMap** base tiles. The MRT track alignment and station positions come straight from OpenStreetMap data via the Overpass API, so the line you see is the real rail alignment, not straight lines between stations.

![Jakarta MRT North–South Line map](screenshot.jpg)

## Features

- Full North–South Line drawn in the official MRT red (`#CE0037`) with the real track geometry from OSM
- All 13 stations as square markers with labels, in line order
- Station list panel — click a station to fly to it; hover to highlight it on the map
- Click any station marker for a popup with the official (sponsored) station name, station code, coordinates and a link to the OSM node
- Three keyless OpenStreetMap-based base styles: OSM Standard (default), HOT (light humanitarian style), OpenTopoMap
- Scale bar, zoom controls, ESC or click-away to close the popup
- No build step and no runtime dependencies to install — the OpenLayers library is vendored in `vendor/`, so `index.html` works when opened directly (`file://`) or from any static host

## Quick start

Serve the folder with any static file server, then open it in a browser:

```bash
# PHP (built in)
php -S 127.0.0.1:8000

# or Python (built in)
python3 -m http.server 8000

# or Node
npx serve .
```

Then visit <http://127.0.0.1:8000>.

> Tip: prefer serving over HTTP rather than opening `index.html` via `file://`.
> OpenStreetMap's tile usage policy blocks requests that send no `Referer`
> header (which is what `file://` pages do), so the background map tiles may
> show "Access blocked" when opened directly from disk. Station data and the
> MRT line are local and always render. Once published on GitHub Pages
> (or any real domain) tiles load fine.

Base map tiles are loaded from the network (OpenStreetMap tile servers), so an
internet connection is needed for the background map; the station data itself
is local. No API key is required — OSM tiles are free with attribution.

## Customizing

- **Stations as spots (dots)** — the default. In `js/app.js` the marker style
  uses `new ol.style.Circle({ radius, fill, stroke })`.
- **Stations as squares** — swap that for
  `new ol.style.RegularShape({ points: 4, radius, angle: Math.PI / 4, fill, stroke })`
  (there is a commented example right above the circle in `js/app.js`).
- Change the line colour via `line.color` in `js/stations.js` (official MRT
  red is `#CE0037`), or restyle the line in `js/app.js` (`lineCasing` /
  `lineCore` layers).

## Repository layout

```
id-mrt-map/
├── index.html              # the map page
├── css/style.css           # poster-style theme (cream paper, ink, MRT red)
├── js/
│   ├── app.js              # map logic (OpenLayers)
│   ├── stations.js         # the 13 stations: names, codes, coordinates, OSM node ids
│   └── track.js            # MRT track geometry from OSM (array of [lon, lat] segments)
├── data/
│   ├── stations.geojson    # same 13 stations as a GeoJSON FeatureCollection
│   └── mrt-line.geojson    # the MRT North–South Line as a MultiLineString
├── vendor/openlayers/      # OpenLayers v10.6.1 (ol.js + ol.css), MIT
└── README.md
```

`data/*.geojson` is handy if you want to reuse the stations/line in QGIS, geojson.io, another map library, etc.

## Where the data comes from

Station coordinates and the track geometry were pulled from **OpenStreetMap** (© OpenStreetMap contributors, ODbL) with the Overpass API on 2026-11-28:

```overpass
# stations (operator "MRT Jakarta", railway=station, station=subway)
node["railway"="station"]["station"="subway"]["operator"~"MRT"](-6.33,106.68,-6.15,106.88);
out center tags;

# track geometry (ways named "MRT Jakarta Jalur Utara-Selatan")
way["name"="MRT Jakarta Jalur Utara-Selatan"](-6.31,106.76,-6.17,106.84);
out geom;
```

To refresh the data, re-run those queries against <https://overpass-api.de/> and regenerate `js/stations.js`, `js/track.js` and `data/*.geojson`. Phase 2 (the East–West line, under construction) is deliberately not included — this map shows the stations that are in operation today.

## Credits & inspiration

- Station/track data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL)
- Base map tiles: © OpenStreetMap contributors (standard tiles, [HOT](https://www.hotosm.org/) style via tile.openstreetmap.fr, [OpenTopoMap](https://opentopomap.org/))
- Map library: [OpenLayers](https://openlayers.org/) v10.6.1 (MIT), vendored in `vendor/openlayers/`
- Visual inspiration: [Imam Hambali](https://www.linkedin.com/in/imam-hambali/)'s Day 24 "Network" map for #30DayMapChallenge (also OpenStreetMap-based)

## License

Code in this repository is MIT licensed. Map data remains © OpenStreetMap contributors under ODbL — keep the attribution when you reuse it.
