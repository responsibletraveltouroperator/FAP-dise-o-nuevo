import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { geoContains } from "d3-geo";

const root = process.cwd();
const outDir = path.join(root, "public/terrain");
const SIZE = 512;
const ZOOM = 12;
const metaPath = path.join(root, "src/assets/terrain-meta.json");
const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
const gal = JSON.parse(fs.readFileSync(path.join(root, "src/assets/ecuador-galapagos.json"), "utf8"));
const feature = gal.features[0];

function ringStats(ring) {
  let minX = Infinity,
    maxX = -Infinity,
    minY = Infinity,
    maxY = -Infinity,
    sx = 0,
    sy = 0;
  for (const [x, y] of ring) {
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
    minY = Math.min(minY, y);
    maxY = Math.max(maxY, y);
    sx += x;
    sy += y;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    area: (maxX - minX) * (maxY - minY),
    cx: sx / ring.length,
    cy: sy / ring.length,
  };
}

const polys = feature.geometry.coordinates.map((p) => p[0]);
const scored = polys.map((ring) => ({ ring, ...ringStats(ring) }));
const core = scored.filter((s) => s.area > 0.05);
const cx = core.reduce((a, s) => a + s.cx, 0) / core.length;
const cy = core.reduce((a, s) => a + s.cy, 0) / core.length;
const kept = scored.filter((s) => {
  const dist = Math.hypot(s.cx - cx, s.cy - cy);
  if (s.cy > 0.15 || s.cy < -1.05 || dist > 1.0) return false;
  return s.area >= 0.04;
});

// Feature solo con islas retenidas → máscara/textura alineadas al mesh
const keptFeature = {
  type: "Feature",
  properties: {},
  geometry: {
    type: "MultiPolygon",
    coordinates: kept.map((s) => [s.ring]),
  },
};

let minLon = Infinity,
  maxLon = -Infinity,
  minLat = Infinity,
  maxLat = -Infinity;
for (const s of kept) {
  minLon = Math.min(minLon, s.minX);
  maxLon = Math.max(maxLon, s.maxX);
  minLat = Math.min(minLat, s.minY);
  maxLat = Math.max(maxLat, s.maxY);
}
const pad = 0.05;
const dx = (maxLon - minLon) * pad;
const dy = (maxLat - minLat) * pad;
const bbox = {
  minLon: minLon - dx,
  maxLon: maxLon + dx,
  minLat: minLat - dy,
  maxLat: maxLat + dy,
};
const aspect = (bbox.maxLon - bbox.minLon) / (bbox.maxLat - bbox.minLat);
console.log("kept", kept.length, "bbox", bbox);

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
async function fetchWithRetry(url, n = 5) {
  for (let i = 0; i < n; i++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!res.ok) throw new Error(String(res.status));
      return Buffer.from(await res.arrayBuffer());
    } catch (e) {
      console.log("retry", i + 1, url.slice(0, 70));
      if (i === n - 1) throw e;
      await new Promise((r) => setTimeout(r, 1200 * (i + 1)));
    }
  }
}

async function loadTiles(kind) {
  const tl = lonLatToTile(bbox.minLon, bbox.maxLat, ZOOM);
  const br = lonLatToTile(bbox.maxLon, bbox.minLat, ZOOM);
  const x0 = Math.floor(tl.x),
    y0 = Math.floor(tl.y),
    x1 = Math.floor(br.x),
    y1 = Math.floor(br.y);
  const cache = new Map();
  const get = async (x, y) => {
    const k = `${x}/${y}`;
    if (!cache.has(k)) {
      cache.set(
        k,
        (async () => {
          const url =
            kind === "elev"
              ? `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${ZOOM}/${x}/${y}.png`
              : `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${ZOOM}/${y}/${x}`;
          const buf = await fetchWithRetry(url);
          const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
          return { data, w: info.width, h: info.height };
        })()
      );
    }
    return cache.get(k);
  };
  const loads = [];
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) loads.push(get(tx, ty));
  await Promise.all(loads);
  return get;
}

function sampleTile(get, lon, lat) {
  const t = lonLatToTile(lon, lat, ZOOM);
  const tx = Math.floor(t.x),
    ty = Math.floor(t.y);
  return get(tx, ty).then((tile) => {
    const ix = Math.min(tile.w - 1, Math.max(0, Math.floor((t.x - tx) * tile.w)));
    const iy = Math.min(tile.h - 1, Math.max(0, Math.floor((t.y - ty) * tile.h)));
    const i = (iy * tile.w + ix) * 4;
    return [tile.data[i], tile.data[i + 1], tile.data[i + 2]];
  });
}

async function run() {
  console.log("elev...");
  const getElev = await loadTiles("elev");
  const gray = Buffer.alloc(SIZE * SIZE);
  const mask = Buffer.alloc(SIZE * SIZE);
  const elev = new Float32Array(SIZE * SIZE);
  const landElev = [];

  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const lon = bbox.minLon + ((px + 0.5) / SIZE) * (bbox.maxLon - bbox.minLon);
      const lat = bbox.maxLat - ((py + 0.5) / SIZE) * (bbox.maxLat - bbox.minLat);
      const on = geoContains(keptFeature, [lon, lat]);
      mask[py * SIZE + px] = on ? 255 : 0;
      const [r, g, b] = await sampleTile(getElev, lon, lat);
      const e = decodeTerrarium(r, g, b);
      elev[py * SIZE + px] = e;
      if (on && Number.isFinite(e)) landElev.push(e);
    }
  }

  landElev.sort((a, b) => a - b);
  const p5 = landElev[Math.floor(landElev.length * 0.05)];
  const p95 = landElev[Math.floor(landElev.length * 0.95)];
  const floor = Math.max(-2, p5);
  const span = Math.max(120, p95 - floor);
  for (let i = 0; i < elev.length; i++) {
    if (!mask[i]) {
      gray[i] = 0;
      continue;
    }
    const t = Math.min(1, Math.max(0, (elev[i] - floor) / span));
    // Curva que resalta volcanes sin aplastar costas
    gray[i] = Math.round(Math.pow(t, 0.72) * 255);
  }
  await sharp(gray, { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .png()
    .toFile(path.join(outDir, "galapagos-height.png"));
  await sharp(mask, { raw: { width: SIZE, height: SIZE, channels: 1 } })
    .png()
    .toFile(path.join(outDir, "galapagos-mask.png"));
  console.log("elev range", floor, floor + span, "p5/p95", p5, p95);

  console.log("sat...");
  const getSat = await loadTiles("sat");
  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const lon = bbox.minLon + ((px + 0.5) / SIZE) * (bbox.maxLon - bbox.minLon);
      const lat = bbox.maxLat - ((py + 0.5) / SIZE) * (bbox.maxLat - bbox.minLat);
      const [r, g, b] = await sampleTile(getSat, lon, lat);
      const o = (py * SIZE + px) * 4;
      // Misma satélite cruda que Loja/Pichincha (sin aclarar)
      rgba[o] = r;
      rgba[o + 1] = g;
      rgba[o + 2] = b;
      rgba[o + 3] = 255;
    }
  }
  await sharp(rgba, { raw: { width: SIZE, height: SIZE, channels: 4 } })
    .jpeg({ quality: 90 })
    .toFile(path.join(outDir, "galapagos-texture.jpg"));

  meta.galapagos = {
    ...meta.galapagos,
    bbox,
    aspect,
    size: SIZE,
    minE: floor,
    maxE: floor + span,
    span,
  };
  fs.writeFileSync(metaPath, JSON.stringify(meta, null, 2));
  fs.writeFileSync(path.join(outDir, "meta.json"), JSON.stringify(meta, null, 2));
  console.log("done");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
