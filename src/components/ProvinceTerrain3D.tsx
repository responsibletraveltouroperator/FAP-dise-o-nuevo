"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useLoader } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import continentGeo from "@/assets/ecuador-continent.json";
import galapagosGeo from "@/assets/ecuador-galapagos.json";
import terrainMeta from "@/assets/terrain-meta.json";

type RegionId = "loja" | "pichincha" | "galapagos";

type RegionMeta = {
  aspect: number;
  bbox: {
    minLon: number;
    maxLon: number;
    minLat: number;
    maxLat: number;
  };
};

export type TerrainPin = { id: string; lng: number; lat: number };
export type TerrainItem = {
  id: string;
  province: string;
  pins: TerrainPin[];
};

const META = terrainMeta as Record<RegionId, RegionMeta>;
const CLICK_DRAG_PX = 6;

/** Borde fino tipo referencia, no bloque grueso */
const EXTRUDE = 0.052;
/** Relieve nítido pero contenido */
const MAX_H: Record<RegionId, number> = {
  loja: 0.07,
  pichincha: 0.075,
  galapagos: 0.085,
};
const MESH_SCALE: Record<RegionId, number> = {
  loja: 0.56,
  pichincha: 0.66,
  galapagos: 0.58,
};
const PIN_R: Record<RegionId, number> = {
  loja: 0.012,
  pichincha: 0.012,
  galapagos: 0.009,
};
/** Cache-bust tras regenerar assets de Galápagos */
const TEX_VER: Record<RegionId, string> = {
  loja: "1",
  pichincha: "1",
  galapagos: "5",
};

/** Borde lateral del relieve — prueba marrón (antes verde #5f8268 / #4e6e56) */
const SIDE = "#6B3E1F";
const BOTTOM = "#5a3418";

type Ring = [number, number][];

function resolveRegionId(province: string): RegionId {
  const key = province
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (key.includes("galapagos")) return "galapagos";
  if (key.includes("pichincha")) return "pichincha";
  return "loja";
}

function sampleGray(data: Uint8ClampedArray, w: number, h: number, u: number, v: number) {
  // Bilinear para relieve más nítido/suave
  const x = u * (w - 1);
  const y = v * (h - 1);
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const fx = x - x0;
  const fy = y - y0;
  const g = (ix: number, iy: number) => data[(iy * w + ix) * 4] / 255;
  const a = g(x0, y0) * (1 - fx) + g(x1, y0) * fx;
  const b = g(x0, y1) * (1 - fx) + g(x1, y1) * fx;
  return a * (1 - fy) + b * fy;
}

function readImageData(img: HTMLImageElement) {
  const canvas = document.createElement("canvas");
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0);
  return ctx.getImageData(0, 0, img.width, img.height);
}

function ringBBox(ring: Ring) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let sx = 0;
  let sy = 0;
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

function extractRings(geometry: { type: string; coordinates: unknown }): Ring[] {
  const rings: Ring[] = [];
  if (geometry.type === "Polygon") {
    const coords = geometry.coordinates as number[][][];
    rings.push(coords[0].map((c) => [c[0], c[1]] as [number, number]));
  } else if (geometry.type === "MultiPolygon") {
    const coords = geometry.coordinates as number[][][][];
    for (const poly of coords) {
      if (poly[0].length >= 8) {
        rings.push(poly[0].map((c) => [c[0], c[1]] as [number, number]));
      }
    }
  }
  return rings;
}

/** Galápagos: quitar islas lejanas (Darwin/Wolf etc.) que rompen la escala */
function filterGalapagosRings(rings: Ring[]): Ring[] {
  const scored = rings.map((ring) => ({ ring, ...ringBBox(ring) }));
  const main = scored.filter((s) => s.area > 0.05);
  if (!main.length) return rings;
  const cx = main.reduce((a, s) => a + s.cx, 0) / main.length;
  const cy = main.reduce((a, s) => a + s.cy, 0) / main.length;
  return scored
    .filter((s) => {
      const dist = Math.hypot(s.cx - cx, s.cy - cy);
      // Núcleo: Isabela/Fernandina/Santiago/Santa Cruz… sin Darwin/Wolf/Genovesa/Española
      if (s.cy > 0.15 || s.cy < -1.05 || dist > 1.0) return false;
      return s.area >= 0.04;
    })
    .map((s) => s.ring);
}

function getFeatureRings(regionId: RegionId): Ring[] {
  if (regionId === "galapagos") {
    const f = (galapagosGeo as { features: { geometry: { type: string; coordinates: unknown } }[] }).features[0];
    return filterGalapagosRings(extractRings(f.geometry));
  }
  const name = regionId === "loja" ? "Loja" : "Pichincha";
  const f = (
    continentGeo as {
      features: { properties: { name: string }; geometry: { type: string; coordinates: unknown } }[];
    }
  ).features.find((x) => x.properties.name === name);
  return f ? extractRings(f.geometry) : [];
}

function lonLatToLocal(lon: number, lat: number, bbox: RegionMeta["bbox"], width: number, depth: number) {
  const u = (lon - bbox.minLon) / (bbox.maxLon - bbox.minLon);
  const v = (bbox.maxLat - lat) / (bbox.maxLat - bbox.minLat);
  return {
    x: u * width - width / 2,
    z: v * depth - depth / 2,
    u,
    v,
  };
}

/** Densifica el contorno → bordes fluidos, no escalonados */
function densifyRing(ring: Ring, maxStep: number): Ring {
  const out: Ring = [];
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i];
    const b = ring[(i + 1) % ring.length];
    out.push(a);
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const dist = Math.hypot(dx, dy);
    const n = Math.max(1, Math.ceil(dist / maxStep));
    for (let k = 1; k < n; k++) {
      const t = k / n;
      out.push([a[0] + dx * t, a[1] + dy * t]);
    }
  }
  return out;
}

function buildSolidIsland(
  ring: Ring,
  bbox: RegionMeta["bbox"],
  width: number,
  depth: number,
  maxH: number,
  heightData: Uint8ClampedArray,
  hw: number,
  hh: number,
  _texBBox?: RegionMeta["bbox"],
  elevPow = 0.88
) {
  const dense = densifyRing(ring, 0.0018);
  const shape = new THREE.Shape();
  dense.forEach((pt, i) => {
    const { x, z } = lonLatToLocal(pt[0], pt[1], bbox, width, depth);
    if (i === 0) shape.moveTo(x, -z);
    else shape.lineTo(x, -z);
  });
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: EXTRUDE,
    bevelEnabled: false,
    curveSegments: 1,
    steps: 1,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, -EXTRUDE, 0);

  const pos = geo.attributes.position as THREE.BufferAttribute;
  if (!geo.index) {
    const tris: number[] = [];
    for (let i = 0; i < pos.count; i++) tris.push(i);
    geo.setIndex(tris);
  }
  const idx = geo.index!;

  // Reclasificar tapa / fondo / lados (Three a veces agrupa distinto)
  const sideIdx: number[] = [];
  const bottomIdx: number[] = [];
  const topIdx: number[] = [];
  for (let i = 0; i < idx.count; i += 3) {
    const a = idx.getX(i);
    const b = idx.getX(i + 1);
    const c = idx.getX(i + 2);
    const avgY = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    if (avgY > -EXTRUDE * 0.25) topIdx.push(a, b, c);
    else if (avgY < -EXTRUDE * 0.75) bottomIdx.push(a, b, c);
    else sideIdx.push(a, b, c);
  }
  const merged = sideIdx.concat(bottomIdx, topIdx);
  geo.setIndex(merged);
  geo.clearGroups();
  geo.addGroup(0, sideIdx.length, 0);
  geo.addGroup(sideIdx.length, bottomIdx.length, 1);
  geo.addGroup(sideIdx.length + bottomIdx.length, topIdx.length, 2);

  const topVerts = new Set<number>();
  for (let i = 0; i < topIdx.length; i++) topVerts.add(topIdx[i]);

  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const y = pos.getY(i);
    const u = THREE.MathUtils.clamp((x + width / 2) / width, 0, 1);
    const v = THREE.MathUtils.clamp((z + depth / 2) / depth, 0, 1);
    uvs[i * 2] = u;
    uvs[i * 2 + 1] = v;

    if (topVerts.has(i) || y > -EXTRUDE * 0.08) {
      const elev = sampleGray(heightData, hw, hh, u, v);
      pos.setY(i, Math.pow(elev, elevPow) * maxH);
    }
  }

  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function IslandMesh({
  geometry,
  colorTex,
}: {
  geometry: THREE.BufferGeometry;
  colorTex: THREE.Texture;
}) {
  const materials = useMemo(() => {
    const side = new THREE.MeshStandardMaterial({ color: SIDE, roughness: 0.7, metalness: 0 });
    const bottom = new THREE.MeshStandardMaterial({ color: BOTTOM, roughness: 0.85, metalness: 0 });
    const top = new THREE.MeshStandardMaterial({
      map: colorTex,
      color: "#ffffff",
      roughness: 0.78,
      metalness: 0.02,
      emissive: "#141210",
      emissiveIntensity: 0.08,
    });
    return [side, bottom, top];
  }, [colorTex]);

  useEffect(() => () => materials.forEach((m) => m.dispose()), [materials]);

  return <mesh geometry={geometry} material={materials} castShadow receiveShadow />;
}

function TerrainMesh({
  regionId,
  pins,
  highlightPinIndex,
  pinImageSrc,
  pinImageAlt,
}: {
  regionId: RegionId;
  pins: TerrainPin[];
  /** Índice sobre pines visibles (no ids crudos: algunos pins caen fuera del mesh) */
  highlightPinIndex?: number | null;
  pinImageSrc?: string | null;
  pinImageAlt?: string;
}) {
  const ver = TEX_VER[regionId];
  const [heightTex, colorTex] = useLoader(THREE.TextureLoader, [
    `/terrain/${regionId}-height.png?v=${ver}`,
    `/terrain/${regionId}-texture.jpg?v=${ver}`,
  ]);

  // UVs con v=0 = norte = tope de la imagen; flipY false para que satélite = silueta
  if (colorTex.flipY !== false) {
    colorTex.flipY = false;
    colorTex.needsUpdate = true;
  }
  colorTex.colorSpace = THREE.SRGBColorSpace;
  colorTex.anisotropy = 8;
  colorTex.wrapS = colorTex.wrapT = THREE.ClampToEdgeWrapping;

  const built = useMemo(() => {
    const meta = META[regionId];
    const rings = getFeatureRings(regionId);
    // Un solo bbox (assets regenerados = islas filtradas) → relieve y forma alineados
    const bbox = meta.bbox;
    const aspect = meta.aspect || (bbox.maxLon - bbox.minLon) / (bbox.maxLat - bbox.minLat) || 1;
    const width = aspect >= 1 ? 2.2 : 2.2 * aspect;
    const depth = aspect >= 1 ? 2.2 / aspect : 2.2;
    const maxH = MAX_H[regionId];
    const elevPow = regionId === "galapagos" ? 0.7 : 0.88;

    const hImg = heightTex.image as HTMLImageElement;
    const hData = readImageData(hImg).data;

    const geos = rings
      .filter((r) => r.length >= 6)
      .map((ring) =>
        buildSolidIsland(ring, bbox, width, depth, maxH, hData, hImg.width, hImg.height, undefined, elevPow)
      );

    const pinPoints = pins
      .map((pin) => {
        const { x, z, u, v } = lonLatToLocal(pin.lng, pin.lat, bbox, width, depth);
        if (u < 0.04 || u > 0.96 || v < 0.04 || v > 0.96) return null;
        const elev = Math.pow(sampleGray(hData, hImg.width, hImg.height, u, v), elevPow);
        return {
          id: pin.id,
          position: [x, elev * maxH + 0.01, z] as [number, number, number],
        };
      })
      .filter(Boolean) as { id: string; position: [number, number, number] }[];

    return { geos, pinPoints };
  }, [heightTex, colorTex, pins, regionId]);

  useEffect(() => {
    return () => built.geos.forEach((g) => g.dispose());
  }, [built]);

  const pinR = PIN_R[regionId];
  const litIndex =
    highlightPinIndex != null && built.pinPoints.length
      ? ((highlightPinIndex % built.pinPoints.length) + built.pinPoints.length) % built.pinPoints.length
      : -1;

  return (
    <group scale={MESH_SCALE[regionId]}>
      {built.geos.map((geo, i) => (
        <IslandMesh key={i} geometry={geo} colorTex={colorTex} />
      ))}
      {built.pinPoints.map((pin, index) => {
        const lit = index === litIndex;
        return (
          <group key={pin.id} position={pin.position}>
            <mesh scale={lit ? 2.05 : 1}>
              <sphereGeometry args={[pinR, 12, 12]} />
              <meshStandardMaterial
                color={lit ? "#B7D84B" : "#F7F2E6"}
                emissive={lit ? "#75B346" : "#E6D3B8"}
                emissiveIntensity={lit ? 1.15 : 0.25}
              />
            </mesh>
            {/* Foto anclada al pin visible: aparece al instante al entrar a la provincia */}
            {lit && pinImageSrc ? (
              <Html
                position={[0, pinR * 2.4, 0]}
                zIndexRange={[40, 0]}
                style={{ pointerEvents: "none", transform: "translate(-50%, -100%)" }}
              >
                <div className="animate-fade-only flex flex-col items-center pb-1">
                  <div className="h-[112px] w-[140px] overflow-hidden rounded-sm bg-[#E6D3B8] shadow-[0_8px_18px_rgba(20,43,31,0.28)] ring-1 ring-white/50">
                    <img
                      src={pinImageSrc}
                      alt={pinImageAlt || ""}
                      decoding="async"
                      className="h-full w-full object-cover"
                      style={{ imageRendering: "auto" }}
                    />
                  </div>
                  <span className="h-5 w-px bg-[#75B346]/85" />
                </div>
              </Html>
            ) : null}
          </group>
        );
      })}
    </group>
  );
}

function Scene({
  regionId,
  pins,
  highlightPinIndex,
  pinImageSrc,
  pinImageAlt,
}: {
  regionId: RegionId;
  pins: TerrainPin[];
  highlightPinIndex?: number | null;
  pinImageSrc?: string | null;
  pinImageAlt?: string;
}) {
  return (
    <>
      <ambientLight intensity={1.28} />
      <directionalLight position={[2.4, 3.8, 2]} intensity={1.55} />
      <directionalLight position={[0.6, 1.5, 2.6]} intensity={1.05} color="#f5f9eb" />
      <directionalLight position={[-2, 1.4, -1.5]} intensity={0.55} color="#eaf3ff" />
      <hemisphereLight args={["#fffaf0", SIDE, 0.62]} />
      <Suspense fallback={null}>
        <TerrainMesh
          regionId={regionId}
          pins={pins}
          highlightPinIndex={highlightPinIndex}
          pinImageSrc={pinImageSrc}
          pinImageAlt={pinImageAlt}
        />
      </Suspense>
      <ContactShadows position={[0, -0.08, 0]} opacity={0.12} scale={6.5} blur={3.2} far={2.5} color="#3d5c45" />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        enableDamping
        dampingFactor={0.08}
        rotateSpeed={0.85}
        // Horizontal 360°; vertical limitado (sin volcar la pieza)
        minPolarAngle={0.55}
        maxPolarAngle={1.25}
        target={[0, 0, 0]}
      />
    </>
  );
}

export default function ProvinceTerrain3D({
  item,
  isActive,
  large = false,
  onSelect,
  highlightPinIndex = null,
  pinImageSrc = null,
  pinImageAlt = "",
}: {
  item: TerrainItem;
  isActive: boolean;
  large?: boolean;
  onSelect?: () => void;
  highlightPinIndex?: number | null;
  pinImageSrc?: string | null;
  pinImageAlt?: string;
}) {
  const regionId = resolveRegionId(item.province);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);

  return (
    <div
      className={`relative aspect-[5/4] w-full overflow-visible ${
        large ? "max-w-[480px]" : "max-w-[420px]"
      }`}
      onPointerDownCapture={(e) => {
        pointerStart.current = { x: e.clientX, y: e.clientY };
        dragged.current = false;
      }}
      onPointerMoveCapture={(e) => {
        if (!pointerStart.current) return;
        if (Math.hypot(e.clientX - pointerStart.current.x, e.clientY - pointerStart.current.y) > CLICK_DRAG_PX) {
          dragged.current = true;
        }
      }}
      onPointerUpCapture={() => {
        const wasDrag = dragged.current;
        pointerStart.current = null;
        if (!wasDrag && onSelect) onSelect();
      }}
      onPointerCancelCapture={() => {
        pointerStart.current = null;
        dragged.current = false;
      }}
    >
      <div className="pointer-events-auto absolute inset-[-28%_-18%_-4%_-18%] overflow-visible">
        <Canvas
          className="h-full w-full touch-none"
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          camera={{ position: [0, 2.15, 2.35], fov: 30, near: 0.1, far: 50 }}
          onCreated={({ gl, camera }) => {
            gl.setClearColor(0x000000, 0);
            camera.lookAt(0, 0, 0);
          }}
          style={{ background: "transparent", width: "100%", height: "100%" }}
        >
          <Scene
            regionId={regionId}
            pins={item.pins}
            highlightPinIndex={highlightPinIndex}
            pinImageSrc={pinImageSrc}
            pinImageAlt={pinImageAlt}
          />
        </Canvas>
      </div>
    </div>
  );
}
