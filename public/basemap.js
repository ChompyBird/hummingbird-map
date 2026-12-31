// The four background maps. All are free, need no key, and must keep their credits:
// OpenFreeMap (light, streets), AWS Terrain Tiles (relief), EOX Sentinel-2 and USGS (aerial).
import { lang } from "./lang.js";

export const BASES = { light: "Plain", streets: "Streets", terrain: "Terrain", aerial: "Aerial" };

const LAND = "#f8f6ec", WATER = "#b5dbe0", PARK = "#dfecd2", COUNTRY = "#83948f", STATE = "#b3c0bb";
const TRIM_LIGHT = /^(building|tunnel_|aeroway|road_|railway|landcover_ice|landcover_glacier|highway_path|highway-|waterway|airport|label_other|boundary_disputed|boundary_3|highway_major_subtle|highway_motorway_subtle)/;
const TRIM_STREETS = /^(natural_earth|building|poi_|tunnel_|.*_rail|landcover_ice|landcover_wetland|landuse_(pitch|track|cemetery|hospital|school)|road_one_way|road_area|highway-name-path|label_other|boundary_disputed|boundary_3)/;

const PAINT = {
  background: { "background-color": LAND },
  water: { "fill-color": WATER },
  park: { "fill-color": PARK },
  landcover_wood: { "fill-color": PARK },
  landuse_residential: { "fill-color": "#f0ece0" },
  water_name_point_label: { "text-color": "#4a7f8b" },
  water_name_line_label: { "text-color": "#4a7f8b" },
};
// The plain map in dark mode. The other three keep their own colors.
const DARK = {
  background: { "background-color": "#21352e" },
  water: { "fill-color": "#0b2229" },
  park: { "fill-color": "#26352e" },
  landcover_wood: { "fill-color": "#26352e" },
  landuse_residential: { "fill-color": "#293631" },
  water_name_point_label: { "text-color": "#7f9fab", "text-halo-color": "rgba(10,18,20,.8)" },
  water_name_line_label: { "text-color": "#7f9fab", "text-halo-color": "rgba(10,18,20,.8)" },
};
// Names in English or the Latin alphabet only. Each part of the map waits for the letters its names need, and names
// in every alphabet took dozens of extra font files when zoomed out.
const NAME = ["coalesce", ["get", lang === "en" ? "name_en" : `name:${lang}`], ["get", "name:latin"], ""];
const MIN_ZOOM = { park: 6, landuse_residential: 8, label_city: 5, label_city_capital: 5, label_town: 8, label_village: 10.5, water_name_point_label: 4 };
// Everything inside this line, drawn through open sea, is hummingbird country.
// Hawaii, Greenland and the Galapagos fall outside it: none has hummingbirds.
export const AMERICAS = [
  [-168.95, 84], [-168.95, 65.5], [-172.3, 63.95], [-174, 61], [-179.9, 54.5], [-179.9, 50], [-150, 45], [-140, 35],
  [-118, 12], [-95, 6], [-86.5, 3], [-86.5, -10], [-85, -30], [-85, -57], [-60, -57], [-50, -50], [-40, -30], [-32, -10],
  [-30, 0], [-45, 15], [-55, 30], [-45, 45], [-48, 55], [-55, 61], [-57.5, 66], [-62, 71], [-66, 74], [-74.5, 76.5],
  [-74.6, 78.2], [-73, 79], [-70, 79.9], [-68.3, 80.6], [-64, 81.5], [-61, 82.1], [-58, 82.6], [-55, 84], [-168.95, 84],
];
const WORLD = [[-180, -85.05], [180, -85.05], [180, 85.05], [-180, 85.05], [-180, -85.05]];
const ELSEWHERE = { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [WORLD, AMERICAS] } };
const inAmericas = ["within", { type: "Polygon", coordinates: [AMERICAS] }];

const RELIEF = {
  type: "raster-dem", encoding: "terrarium", tileSize: 256, maxzoom: 13,
  tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
  attribution: 'Terrain: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">USGS, NOAA and others</a>',
};
const AERIAL_WORLD = {
  type: "raster", tileSize: 256, maxzoom: 14,
  tiles: ["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg"],
  attribution: '<a href="https://cloudless.eox.at" target="_blank" rel="noopener">EOxCloudless</a> by <a href="https://eox.at" target="_blank" rel="noopener">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2020)',
};
// Sharper, but only for the contiguous states.
const AERIAL_USA = {
  type: "raster", tileSize: 256, minzoom: 10, maxzoom: 16, bounds: [-124.8, 24.4, -66.9, 49.4],
  tiles: ["https://basemap.nationalmap.gov/arcgis/rest/services/USGSImageryOnly/MapServer/tile/{z}/{y}/{x}"],
  attribution: "USDA, USGS The National Map: Orthoimagery",
};

const fetched = new Map();
async function fetchStyle(name) {
  if (!fetched.has(name)) {
    const res = await fetch(`https://tiles.openfreemap.org/styles/${name}`);
    if (!res.ok) throw new Error(res.status);
    fetched.set(name, await res.json());
  }
  return structuredClone(fetched.get(name));
}

export async function loadStyle(kind, dark = false) {
  let style;
  try {
    style = await fetchStyle(kind === "streets" ? "liberty" : "positron");
  } catch {
    // Sightings still work on a plain background if the map service is down.
    return { version: 8, sources: {}, layers: [{ id: "background", type: "background", paint: { "background-color": dark ? DARK.water["fill-color"] : WATER } }] };
  }

  const streets = kind === "streets", aerial = kind === "aerial", terrain = kind === "terrain";
  const line = aerial
    ? { country: "#ffffff", state: "rgba(255,255,255,.65)" }
    : dark ? { country: "#8da39b", state: "#5a6e66" }
    : { country: COUNTRY, state: terrain || streets ? "#93a39d" : STATE };
  const text = aerial
    ? { "text-color": "#ffffff", "text-halo-color": "rgba(10,25,20,.85)", "text-halo-width": 1.5 }
    : dark ? { "text-color": "#d3e0db", "text-halo-color": "rgba(12,20,17,.9)", "text-halo-width": 1.6 }
    : { "text-color": "#3f524c", "text-halo-color": "rgba(255,255,255,.92)", "text-halo-width": 1.6 };

  const layers = [];
  for (const layer of style.layers) {
    if ((streets ? TRIM_STREETS : TRIM_LIGHT).test(layer.id)) continue;
    if (JSON.stringify(layer.layout?.["text-field"] ?? "").includes("name:nonlatin")) layer.layout = { ...layer.layout, "text-field": NAME };
    if (!streets) {
      if (PAINT[layer.id]) layer.paint = { ...layer.paint, ...PAINT[layer.id], ...(dark && DARK[layer.id]) };
      if (dark && layer.id.startsWith("highway_")) layer.paint = { ...layer.paint, "line-color": layer.id.endsWith("_casing") ? "#1a2420" : layer.id.includes("minor") ? "#33433d" : "#4b5e56" };
      if (MIN_ZOOM[layer.id]) layer.minzoom = MIN_ZOOM[layer.id];
    }

    if (aerial) {
      if (layer.id === "background") {
        layers.push(layer, { id: "aerial_world", type: "raster", source: "aerial_world" }, { id: "aerial_usa", type: "raster", source: "aerial_usa", minzoom: 10 });
        continue;
      }
      if (layer.type === "fill" || layer.id.endsWith("_casing")) continue;
      if (layer.id.startsWith("highway_")) layer.paint = { ...layer.paint, "line-color": "#ffe7a3", "line-opacity": 0.65 };
    }
    if (terrain && /^(landcover_wood|landuse_residential|park)$/.test(layer.id)) continue; // would hide the relief
    if (layer.id === "water") {
      if (terrain) {
        layers.push({
          id: "elevation", type: "color-relief", source: "relief",
          paint: { "color-relief-color": ["interpolate", ["linear"], ["elevation"],
            0, "#dfe9d3", 300, "#e6ebcf", 900, "#efe5c4", 1700, "#e3cfa9", 2700, "#d1b795", 3800, "#e4dcd3", 5000, "#ffffff"] },
        }, {
          id: "hillshade", type: "hillshade", source: "relief",
          paint: { "hillshade-exaggeration": 0.45, "hillshade-shadow-color": "#5b5344", "hillshade-highlight-color": "#ffffff", "hillshade-accent-color": "#7d735f" },
        });
      }
      // Drawn under the water, so only land is hatched. Aerial photos are left clear.
      layers.push({ id: "elsewhere", type: "fill", source: "elsewhere", paint: { "fill-pattern": "hatch" } });
    }
    if (layer.id === "boundary_2") {
      layers.push({
        id: "state_borders", type: "line", source: layer.source, "source-layer": "boundary", minzoom: 2.5,
        // Level 3 is a group of states, such as Brazil's five regions. A state border that is also a region border
        // carries only that level, so leaving it out breaks the line.
        filter: ["all", ["match", ["get", "admin_level"], [3, 4], true, false], ["!=", ["get", "maritime"], 1]],
        layout: { "line-join": "round" },
        paint: { "line-color": line.state, "line-width": ["interpolate", ["linear"], ["zoom"], 2.5, 0.6, 5, 1.1, 9, 1.8] },
      }, {
        // Disputed stretches of a country's border are kept apart in the data. Dashed, so the border has no gaps.
        id: "disputed_borders", type: "line", source: layer.source, "source-layer": "boundary",
        filter: ["all", ["==", ["get", "admin_level"], 2], ["==", ["get", "disputed"], 1], ["!=", ["get", "maritime"], 1]],
        paint: { "line-color": line.country, "line-dasharray": [3, 2], "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.8, 6, 1.6, 10, 2.4] },
      });
      layer.paint = { ...layer.paint, "line-color": line.country, "line-width": ["interpolate", ["linear"], ["zoom"], 2, 0.8, 6, 1.6, 10, 2.4] };
    }
    if (aerial && layer.id.startsWith("water_name")) layer.paint = { ...layer.paint, ...text, "text-color": "#cfe6ef" };

    if (layer.id.startsWith("label_")) {
      layer.paint = { ...layer.paint, ...text, "text-opacity": ["case", inAmericas, 1, 0.45] };
      if (layer.id === "label_state") {
        layer.minzoom = 3.6;
        layer.maxzoom = 8;
        layer.layout = { ...layer.layout, "text-size": ["interpolate", ["linear"], ["zoom"], 3.6, 9.5, 6, 13], "text-letter-spacing": 0.06, "text-max-width": 7 };
        if (!aerial) layer.paint["text-color"] = dark ? "#9fb3ab" : terrain || streets ? "#66776f" : "#85958f";
        // "Department of ..." style names are long, so they wait until there is room.
        const name = ["coalesce", ["get", "name:en"], ["get", "name"], ""];
        const long = ["any", ...["Department", "Region", "Province"].map((word) => ["in", word, name])];
        layers.push({ ...layer, filter: ["all", layer.filter, ["!", long]] },
          { ...layer, id: "label_state_long", minzoom: 6, maxzoom: 9, filter: ["all", layer.filter, long] });
        continue;
      }
      if (/city|town|village/.test(layer.id)) {
        // Let names move to whichever side of the dot is free.
        layer.layout = { ...layer.layout, "text-variable-anchor": ["left", "right", "top", "bottom"], "text-radial-offset": 0.6, "text-justify": "auto" };
        delete layer.layout["text-anchor"];
        delete layer.layout["text-offset"];
      }
    }
    layers.push(layer);
  }

  style.sources.elsewhere = { type: "geojson", data: ELSEWHERE };
  if (terrain) style.sources.relief = RELIEF;
  if (aerial) Object.assign(style.sources, { aerial_world: AERIAL_WORLD, aerial_usa: AERIAL_USA });
  style.layers = layers;
  return style;
}