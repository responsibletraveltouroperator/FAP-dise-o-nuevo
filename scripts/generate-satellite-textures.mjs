/**
 * Texturas satélite realistas (Esri World Imagery) + height/mask ya existentes.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const outDir = path.join(root, "public", "terrain");
const SIZE = 512;
const ZOOM = 11;

const meta = JSON.parse(fs.readFileSync(path.join(outDir, "meta.json"), "utf8"));

function lonLatToTile(lon, lat, z) {
  const n = 2 ** z;
  const x = ((lon + 180) / 360) * n;
  const latRad = (lat * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * n;
  return { x, y };
}

async function fetchTile(z, x, y) {
  // Esri World Imagery
  const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`tile ${z}/${x}/${y} ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}

async function buildTexture(bbox) {
  const { minLon, maxLon, minLat, maxLat } = bbox;
  const tl = lonLatToTile(minLon, maxLat, ZOOM);
  const br = lonLatToTile(maxLon, minLat, ZOOM);
  const x0 = Math.floor(tl.x);
  const y0 = Math.floor(tl.y);
  const x1 = Math.floor(br.x);
  const y1 = Math.floor(br.y);

  const cache = new Map();
  const get = async (x, y) => {
    const k = `${x}/${y}`;
    if (!cache.has(k)) {
      cache.set(
        k,
        (async () => {
          const buf = await fetchTile(ZOOM, x, y);
          const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
          return { data, w: info.width, h: info.height };
        })()
      );
    }
    return cache.get(k);
  };

  const loads = [];
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) loads.push(get(tx, ty));
  }
  await Promise.all(loads);

  const rgba = Buffer.alloc(SIZE * SIZE * 4);
  for (let py = 0; py < SIZE; py++) {
    for (let px = 0; px < SIZE; px++) {
      const lon = minLon + ((px + 0.5) / SIZE) * (maxLon - minLon);
      const lat = maxLat - ((py + 0.5) / SIZE) * (maxLat - minLat);
      const t = lonLatToTile(lon, lat, ZOOM);
      const tx = Math.floor(t.x);
      const ty = Math.floor(t.y);
      const tile = await get(tx, ty);
      const fx = (t.x - tx) * tile.w;
      const fy = (t.y - ty) * tile.h;
      const ix = Math.min(tile.w - 1, Math.max(0, Math.floor(fx)));
      const iy = Math.min(tile.h - 1, Math.max(0, Math.floor(fy)));
      const i = (iy * tile.w + ix) * 4;
      const o = (py * SIZE + px) * 4;
      rgba[o] = tile.data[i];
      rgba[o + 1] = tile.data[i + 1];
      rgba[o + 2] = tile.data[i + 2];
      rgba[o + 3] = 255;
    }
  }

  return sharp(rgba, { raw: { width: SIZE, height: SIZE, channels: 4 } })
    .jpeg({ quality: 90 })
    .toBuffer();
}

async function main() {
  for (const id of Object.keys(meta)) {
    console.log("→ textura", id);
    const jpg = await buildTexture(meta[id].bbox);
    fs.writeFileSync(path.join(outDir, `${id}-texture.jpg`), jpg);
    // Aplicar máscara: fuera de provincia → transparente en PNG auxiliar (opcional)
    console.log("  ok");
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
