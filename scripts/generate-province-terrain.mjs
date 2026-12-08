/**
 * Genera heightmap DEM (Terrarium), máscara GeoJSON y textura satélite
 * recortada para Loja, Pichincha y Galápagos.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { geoMercator, geoContains } from "d3-geo";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "public", "terrain");
const SIZE = 256;
const ZOOM = 10;

const REGIONS = [
  {
    id: "loja",
    name: "Loja",
    geo: "continent",
    pad: 0.04,
    texture: "ecuador-relief-real.jpg",
    projection: { center: [-78.55, -1.68], scale: 6150, w: 800, h: 760 },
  },
  {
    id: "pichincha",
    name: "Pichincha",
    geo: "continent",
    pad: 0.04,
    texture: "ecuador-relief-real.jpg",
    projection: { center: [-78.55, -1.68], scale: 6150, w: 800, h: 760 },
  },
  {
    id: "galapagos",
    name: "Galápagos",
    geo: "galapagos",
    pad: 0.08,
    texture: "galapagos-relief-real.jpg",
    projection: { center: [-90.5, -0.55], scale: 6400, w: 300, h: 300 },
  },
];

function lonLatToTile(lon, lat, z) {
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

function decodeTerrarium(r, g, b) {
  return r * 256 + g + b / 256 - 32768;
}

function bboxOfFeature(feature, pad = 0) {
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const walk = (c) => {
    if (typeof c[0] === "number") {
      minX = Math.min(minX, c[0]);
      maxX = Math.max(maxX, c[0]);
      minY = Math.min(minY, c[1]);
      maxY = Math.max(maxY, c[1]);
    } else {
      c.forEach(walk);
    }
  };
  walk(feature.geometry.coordinates);
  const dx = (maxX - minX) * pad;
  const dy = (maxY - minY) * pad;
  return {
    minLon: minX - dx,
    maxLon: maxX + dx,
    minLat: minY - dy,
    maxLat: maxY + dy,
  };
}

async function fetchTile(z, x, y) {
  const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Tile ${z}/${x}/${y}: ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function buildHeightmap(bbox, feature) {
  const { minLon, maxLon, minLat, maxLat } = bbox;
  const tl = lonLatToTile(minLon, maxLat, ZOOM);
  const br = lonLatToTile(maxLon, minLat, ZOOM);
  const x0 = Math.floor(tl.x);
  const y0 = Math.floor(tl.y);
  const x1 = Math.floor(br.x);
  const y1 = Math.floor(br.y);

  const tileCache = new Map();
  const getTile = async (x, y) => {
    const key = `${x}/${y}`;
    if (!tileCache.has(key)) {
      tileCache.set(
        key,
        (async () => {
          const buf = await fetchTile(ZOOM, x, y);
          const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
          return { data, w: info.width, h: info.height };
        })()
      );
    }
    return tileCache.get(key);
  };

  const loads = [];
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) loads.push(getTile(tx, ty));
  }
  await Promise.all(loads);

  const elev = new Float32Array(SIZE * SIZE);
  const land = new Uint8Array(SIZE * SIZE);
  let minE = Infinity;
  let maxE = -Infinity;

  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const lon = minLon + ((px + 0.5) / SIZE) * (maxLon - minLon);
      const lat = maxLat - ((py + 0.5) / SIZE) * (maxLat - minLat);
      const onLand = geoContains(feature, [lon, lat]);
      land[py * SIZE + px] = onLand ? 1 : 0;
      const t = lonLatToTile(lon, lat, ZOOM);
      const tx = Math.floor(t.x);
      const ty = Math.floor(t.y);
      const tile = await getTile(tx, ty);
      const fx = (t.x - tx) * tile.w;
      const fy = (t.y - ty) * tile.h;
      const ix = Math.min(tile.w - 1, Math.max(0, Math.floor(fx)));
      const iy = Math.min(tile.h - 1, Math.max(0, Math.floor(fy)));
      const i = (iy * tile.w + ix) * 4;
      const e = decodeTerrarium(tile.data[i], tile.data[i + 1], tile.data[i + 2]);
      elev[py * SIZE + px] = e;
      if (onLand && Number.isFinite(e)) {
        minE = Math.min(minE, e);
        maxE = Math.max(maxE, e);
      }
    }
  }

  // Normalizar SOLO con elevaciones dentro de la máscara (clave en Galápagos)
  const floor = Number.isFinite(minE) ? Math.max(minE, -2) : 0;
  const span = Math.max(80, (Number.isFinite(maxE) ? maxE : floor + 80) - floor);
  const gray = Buffer.alloc(SIZE * SIZE);
  for (let i = 0; i < elev.length; i++) {
    if (!land[i]) {
      gray[i] = 0;
      continue;
    }
    const e = Math.max(floor, elev[i]);
    gray[i] = Math.round(((e - floor) / span) * 255);
  }

  return {
    gray,
    meta: { minE: floor, maxE: floor + span, span, bbox, size: SIZE },
  };
}

function buildMask(feature, bbox) {
  const { minLon, maxLon, minLat, maxLat } = bbox;
  const alpha = Buffer.alloc(SIZE * SIZE);
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const lon = minLon + ((px + 0.5) / SIZE) * (maxLon - minLon);
      const lat = maxLat - ((py + 0.5) / SIZE) * (maxLat - minLat);
      alpha[py * SIZE + px] = geoContains(feature, [lon, lat]) ? 255 : 0;
    }
  }
  return alpha;
}

async function cropTexture(region, bbox) {
  const texPath = path.join(root, "src", "assets", region.texture);
  const { center, scale, w, h } = region.projection;
  const proj = geoMercator().center(center).scale(scale).translate([w / 2, h / 2]);
  const corners = [
    [bbox.minLon, bbox.maxLat],
    [bbox.maxLon, bbox.maxLat],
    [bbox.maxLon, bbox.minLat],
    [bbox.minLon, bbox.minLat],
  ].map((c) => proj(c));
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  let left = Math.floor(Math.min(...xs));
  let top = Math.floor(Math.min(...ys));
  let right = Math.ceil(Math.max(...xs));
  let bottom = Math.ceil(Math.max(...ys));
  left = Math.max(0, Math.min(w - 1, left));
  top = Math.max(0, Math.min(h - 1, top));
  right = Math.max(left + 1, Math.min(w, right));
  bottom = Math.max(top + 1, Math.min(h, bottom));
  const cw = right - left;
  const ch = bottom - top;

  const resized = await sharp(texPath).resize(w, h, { fit: "fill" }).jpeg({ quality: 95 }).toBuffer();
  return sharp(resized)
    .extract({ left, top, width: cw, height: ch })
    .resize(SIZE, SIZE, { fit: "fill" })
    .jpeg({ quality: 88 })
    .toBuffer();
}

async function main() {
  fs.mkdirSync(outDir, { recursive: true });
  const continent = JSON.parse(fs.readFileSync(path.join(root, "src/assets/ecuador-continent.json"), "utf8"));
  const galapagos = JSON.parse(fs.readFileSync(path.join(root, "src/assets/ecuador-galapagos.json"), "utf8"));

  const metaAll = {};

  for (const region of REGIONS) {
    console.log(`→ ${region.id}`);
    const collection = region.geo === "galapagos" ? galapagos : continent;
    const feature =
      region.geo === "galapagos"
        ? collection.features[0]
        : collection.features.find((f) => f.properties.name === region.name);
    if (!feature) throw new Error(`Feature not found: ${region.name}`);

    const bbox = bboxOfFeature(feature, region.pad);
    const { gray, meta } = await buildHeightmap(bbox, feature);
    const mask = buildMask(feature, bbox);
    const texture = await cropTexture(region, bbox);

    // Three.js alphaMap lee el canal verde (gris): blanco = opaco, negro = transparente
    await sharp(gray, { raw: { width: SIZE, height: SIZE, channels: 1 } })
      .png()
      .toFile(path.join(outDir, `${region.id}-height.png`));
    await sharp(mask, { raw: { width: SIZE, height: SIZE, channels: 1 } })
      .png()
      .toFile(path.join(outDir, `${region.id}-mask.png`));
    fs.writeFileSync(path.join(outDir, `${region.id}-texture.jpg`), texture);

    metaAll[region.id] = {
      ...meta,
      name: region.name,
      aspect: (bbox.maxLon - bbox.minLon) / (bbox.maxLat - bbox.minLat),
    };
    console.log(`  elev ${meta.minE.toFixed(0)}…${meta.maxE.toFixed(0)} m`);
  }

  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(metaAll, null, 2));
  console.log("Listo →", outDir);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
