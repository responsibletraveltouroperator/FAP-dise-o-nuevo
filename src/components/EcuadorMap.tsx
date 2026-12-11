"use client";

import { useState, type ComponentProps } from "react";
import dynamic from "next/dynamic";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import continentGeo from "@/assets/ecuador-continent.json";
import galapagosGeo from "@/assets/ecuador-galapagos.json";
import ecuadorReliefImg from "@/assets/ecuador-relief-real.jpg";
import galapagosReliefImg from "@/assets/galapagos-relief-real.jpg";

const ProvinceTerrain3D = dynamic(() => import("@/components/ProvinceTerrain3D"), {
  ssr: false,
  loading: () => (
    <div className="aspect-square w-full max-w-[350px] animate-pulse rounded-sm bg-[#E6D3B8]/70" />
  ),
});

type GeoProp = ComponentProps<typeof Geographies>["geography"];
const continentGeography = continentGeo as unknown as GeoProp;
const galapagosGeography = galapagosGeo as unknown as GeoProp;

function getImgSrc(img: string | { src: string }): string {
  return typeof img === "string" ? img : img.src;
}

export interface MapProject {
  id: string;
  name: string;
  category: "proyectos" | "experiencias" | "empresas";
  place: string;
  tag: string;
  lng: number;
  lat: number;
  /** Más ubicaciones del mismo proyecto; las de longitud <= -84 se dibujan en el recuadro de Galápagos. */
  extraPins?: { lng: number; lat: number }[];
}

const GALAPAGOS_MAX_LNG = -84;
/** El recuadro de Galápagos (viewBox 300) se dibuja a ~la mitad de escala que el continente (viewBox 800). */
const GALAPAGOS_PIN_BOOST = 2.25;

function PinGlyph({ selected, scale }: { selected: boolean; scale: number }) {
  return (
    <g transform="translate(-12, -24)">
      <g
        className="transition-transform duration-300"
        style={{
          transform: `scale(${scale})`,
          transformOrigin: "12px 24px",
          filter: "drop-shadow(0 2px 4px rgba(0, 0, 0, 0.45))",
        }}
      >
        <path
          d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"
          fill="#ffffff"
          stroke={selected ? "#B7D84B" : "#142b1f"}
          strokeWidth={selected ? 1.8 : 1.1}
        />
        <circle cx="12" cy="9" r="2.6" fill={selected ? "#2E6B3F" : "#142b1f"} />
      </g>
    </g>
  );
}

export interface HighlightRegion {
  id: string;
  province: string;
}

interface EcuadorMapProps {
  projects: MapProject[];
  activeProjectId: string;
  onSelectProject: (proj: MapProject) => void;
  /** Al tocar una provincia con varios proyectos (no un pin) recibe todos los de esa provincia. */
  onSelectProvince?: (projects: MapProject[]) => void;
  /** Si llega, el mapa ilumina provincias enteras y oculta los puntos. */
  highlightRegions?: HighlightRegion[];
  showLegend?: boolean;
  /** Puntos extra que el mapa puede mostrar encima de las regiones, por ejemplo desde la línea de tiempo. */
  scatterPins?: { id: string; lng: number; lat: number }[];
  /** Encaja el país completo, con Galápagos, en el alto de la pantalla. */
  fitViewport?: boolean;
  /** Cuando hay foto de fondo oscura detrás del mapa, cambia etiquetas como Islas Galápagos a blanco. */
  darkBg?: boolean;
  /** Secuencia opcional: full -> lit (se iluminan y agrandan las 3) -> isolated (desaparece el resto del mapa y quedan sin iluminación con puntos). */
  isolatedStage?: "full" | "lit" | "isolated";
}

function normalizeName(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

export default function EcuadorMap({
  projects,
  activeProjectId,
  onSelectProject,
  onSelectProvince,
  highlightRegions,
  showLegend = true,
  scatterPins,
  fitViewport = false,
  darkBg = false,
  isolatedStage = "full",
}: EcuadorMapProps) {
  const [hoveredProvince, setHoveredProvince] = useState<string | null>(null);
  const regionMode = Boolean(highlightRegions?.length);
  const galapagosProject = projects.find(p => p.id === "galapagos");
  const continentProjects = projects.filter(p => p.id !== "galapagos");
  const galapagosRegion = highlightRegions?.find((region) => normalizeName(region.province).includes("galapagos"));
  const galapagosInsetScale =
    isolatedStage === "isolated"
      ? galapagosRegion?.id === activeProjectId
        ? 1.32
        : 1.24
      : isolatedStage === "lit" && galapagosRegion
        ? 1.14
        : galapagosRegion && galapagosRegion.id === activeProjectId
          ? 1.25
          : 1;

  const regionForProvince = (name: string) => {
    if (!highlightRegions) return undefined;
    const normalized = normalizeName(name);
    return highlightRegions.find((region) => normalizeName(region.province) === normalized);
  };

  const regionsForProvince = (name: string) => {
    if (!highlightRegions) return [];
    const normalized = normalizeName(name);
    return highlightRegions.filter((region) => normalizeName(region.province) === normalized);
  };

  // Provincias que tienen 2 o más proyectos: además de iluminarse, muestran sus puntos
  const multiProjectIds = new Set<string>();
  if (highlightRegions) {
    const byProvince = new Map<string, string[]>();
    for (const r of highlightRegions) {
      const key = normalizeName(r.province);
      const arr = byProvince.get(key) ?? [];
      arr.push(r.id);
      byProvince.set(key, arr);
    }
    for (const ids of byProvince.values()) {
      if (ids.length > 1) {
        ids.forEach((id) => multiProjectIds.add(id));
      }
    }
  }

  const selectRegion = (regionId: string) => {
    const project = projects.find((item) => item.id === regionId);
    if (project) onSelectProject(project);
  };

  const continentImgUrl = getImgSrc(ecuadorReliefImg);
  const galapagosImgUrl = getImgSrc(galapagosReliefImg);

  return (
    <div className={`relative mx-auto lg:mx-0 select-none ${fitViewport ? "w-full max-w-none" : "w-[calc(100%-50px)] max-w-[820px]"}`}>
      
      {/* MAPA PRINCIPAL: ECUADOR CONTINENTAL (Sin efecto hover en provincias; solo los pines son interactivos) */}
      <div className={`relative mx-auto aspect-[1.04/1] w-full ${darkBg ? "drop-shadow-[0_0_18px_rgba(255,255,255,0.42)]" : "drop-shadow-[0_24px_42px_rgba(20,43,31,0.24)]"}`}>
        <ComposableMap
          width={800}
          height={760}
          projection="geoMercator"
          projectionConfig={{
            center: [-78.55, -1.68],
            scale: 6150
          }}
          className="h-full w-full overflow-visible"
        >
          <defs>
            {/* Patrón de imagen topográfica real de Ecuador calibrado 1:1 con el viewBox */}
            <filter id="region-light" x="-25%" y="-25%" width="150%" height="150%">
              <feComponentTransfer>
                <feFuncR type="linear" slope="1.12" intercept="0.03" />
                <feFuncG type="linear" slope="1.45" intercept="0.08" />
                <feFuncB type="linear" slope="0.85" intercept="0" />
              </feComponentTransfer>
            </filter>
            <filter id="region-light-active" x="-35%" y="-35%" width="170%" height="170%">
              <feComponentTransfer>
                <feFuncR type="linear" slope="1.25" intercept="0.06" />
                <feFuncG type="linear" slope="1.78" intercept="0.13" />
                <feFuncB type="linear" slope="0.92" intercept="0" />
              </feComponentTransfer>
            </filter>
            <pattern
              id="ecuador-topo-pattern"
              patternUnits="userSpaceOnUse"
              x="0"
              y="0"
              width="800"
              height="760"
            >
              <image
                href={continentImgUrl}
                x="0"
                y="0"
                width="800"
                height="760"
                preserveAspectRatio="none"
                style={{ filter: "brightness(1.12) contrast(1.08) saturate(1.22)" }}
              />
            </pattern>
          </defs>

          {/* Provincias: relieve en el home; en modo región se iluminan Loja, Pichincha, etc. */}
          <Geographies geography={continentGeography}>
            {({ geographies }) =>
              [...geographies]
                .sort((a, b) => {
                  const nameOf = (geo: (typeof geographies)[number]) =>
                    String((geo.properties as { name?: string } | undefined)?.name ?? "");
                  const aActive = regionsForProvince(nameOf(a)).some((r) => r.id === activeProjectId);
                  const bActive = regionsForProvince(nameOf(b)).some((r) => r.id === activeProjectId);
                  return Number(aActive) - Number(bActive);
                })
                .map((geo) => {
                const provinceName = String((geo.properties as { name?: string } | undefined)?.name ?? "");
                const provinceRegions = regionsForProvince(provinceName);
                const region = provinceRegions[0];
                const isPlanted = provinceRegions.length > 0;
                const isActive = provinceRegions.some((r) => r.id === activeProjectId);
                const isLitStage = isolatedStage === "lit";
                const isIsolatedStage = isolatedStage === "isolated";
                const fill = "url(#ecuador-topo-pattern)";
                const stroke = !regionMode
                  ? "rgba(255, 255, 255, 0.25)"
                  : isIsolatedStage
                    ? isPlanted
                      ? isActive
                        ? "#6B3E1F"
                        : "rgba(107, 62, 31, 0.55)"
                      : "transparent"
                    : isLitStage && isPlanted
                      ? "#B7D84B"
                      : isActive
                        ? "#B7D84B"
                        : isPlanted
                          ? "#75B346"
                          : "rgba(255, 255, 255, 0.28)";
                const strokeWidth = !regionMode ? 0.55 : isIsolatedStage ? (isActive ? 2.1 : isPlanted ? 1.3 : 0) : isActive || (isLitStage && isPlanted) ? 2.1 : isPlanted ? 1.4 : 0.5;
                const interactive = regionMode && isPlanted;
                const hovered = hoveredProvince === provinceName;
                const light = isIsolatedStage
                  ? undefined
                  : isLitStage && isPlanted
                    ? "url(#region-light-active)"
                    : isActive
                      ? "url(#region-light-active)"
                      : isPlanted
                        ? "url(#region-light)"
                        : undefined;
                const provinceOpacity = isIsolatedStage && !isPlanted ? 0 : 1;
                const provinceScale = isIsolatedStage && isPlanted
                  ? isActive
                    ? 1.32
                    : 1.24
                  : isLitStage && isPlanted
                    ? 1.14
                    : isActive
                      ? 1.07
                      : hovered
                        ? 1.03
                        : 1;

                return (
                  <Geography
                    key={geo.rsmKey}
                    geography={geo}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={strokeWidth}
                    filter={light}
                    onClick={() => {
                      if (!region) return;
                      const provinceProjects = [...new Set(provinceRegions.map((r) => r.id))]
                        .map((id) => projects.find((p) => p.id === id))
                        .filter((p): p is MapProject => Boolean(p));
                      if (onSelectProvince && provinceProjects.length > 1) onSelectProvince(provinceProjects);
                      else selectRegion(region.id);
                    }}
                    onMouseEnter={() => {
                      if (interactive) setHoveredProvince(provinceName);
                    }}
                    onMouseLeave={() => setHoveredProvince(null)}
                    style={{
                      outline: "none",
                      cursor: interactive ? "pointer" : "default",
                      pointerEvents: (isIsolatedStage && !isPlanted) || (regionMode && !isPlanted) ? "none" : regionMode ? "auto" : "none",
                      opacity: provinceOpacity,
                      transform: `scale(${provinceScale})`,
                      transformBox: "fill-box",
                      transformOrigin: "center",
                      transition: "transform 0.85s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.85s ease-out",
                    }}
                  />
                );
              })
            }
          </Geographies>

          {/* MARCADORES / PINES DE UBICACIÓN BLANCOS */}
          {isolatedStage !== "isolated" && continentProjects.map((proj) => {
            const isSelected = activeProjectId === proj.id;
            return (
              <Marker
                key={proj.id}
                coordinates={[proj.lng, proj.lat]}
                onClick={() => onSelectProject(proj)}
                className="cursor-pointer group"
              >
                <PinGlyph selected={isSelected} scale={isSelected ? 1.24 : 0.96} />

                <text
                  textAnchor="middle"
                  y={14}
                  className={`text-[11px] font-bold tracking-tight pointer-events-none transition-opacity duration-200 fill-[#10120f] ${
                    isSelected ? "opacity-100 font-extrabold" : "opacity-0 group-hover:opacity-100"
                  }`}
                  style={{
                    paintOrder: "stroke",
                    stroke: "#ffffff",
                    strokeWidth: 3.5,
                    strokeLinejoin: "round"
                  }}
                >
                  {proj.place}
                </text>
              </Marker>
            );
          })}
          {isolatedStage !== "isolated" &&
            continentProjects.flatMap((proj) =>
              (proj.extraPins ?? [])
                .filter((pin) => pin.lng > GALAPAGOS_MAX_LNG)
                .map((pin) => (
                  <Marker
                    key={`${proj.id}-${pin.lng}-${pin.lat}`}
                    coordinates={[pin.lng, pin.lat]}
                    onClick={() => onSelectProject(proj)}
                    className="cursor-pointer"
                  >
                    <PinGlyph
                      selected={activeProjectId === proj.id}
                      scale={activeProjectId === proj.id ? 1.24 : 0.96}
                    />
                  </Marker>
                ))
            )}
          {scatterPins?.filter((pin) => pin.lng > -84).map((pin) => (
            <Marker key={pin.id} coordinates={[pin.lng, pin.lat]}>
              <circle r={4.2} fill="#E6D3B8" opacity={0.45} style={{ animation: "fadeOnly 0.55s ease both" }} />
              <circle r={2.3} fill="#F7F2E6" stroke="#6B3E1F" strokeWidth={0.8} />
            </Marker>
          ))}
        </ComposableMap>

        {/* ISLAS GALÁPAGOS CON RELIEVE REAL (Sin efecto hover en islas; solo el pin interactúa) */}
        <div
          className={`absolute top-[3%] left-[2%] w-[calc(22%-50px)] sm:w-[calc(24%-50px)] aspect-square pointer-events-auto origin-center transition-transform duration-700 ${darkBg ? "drop-shadow-[0_0_14px_rgba(255,255,255,0.55)]" : "drop-shadow-[0_10px_18px_rgba(20,43,31,0.2)]"} ${
            galapagosInsetScale > 1 ? "z-10" : ""
          }`}
          style={{ transform: `scale(${galapagosInsetScale})` }}
        >
          {galapagosRegion && (
            <button
              type="button"
              aria-label="Ver Galápagos"
              className="absolute inset-0 z-20 cursor-pointer"
              onClick={() => selectRegion(galapagosRegion.id)}
            />
          )}
          <ComposableMap
            width={300}
            height={300}
            projection="geoMercator"
            projectionConfig={{
              center: [-90.5, -0.55],
              scale: 6600
            }}
            className="h-full w-full overflow-visible"
          >
            <defs>
              <filter id="galapagos-light" x="-25%" y="-25%" width="150%" height="150%">
                <feComponentTransfer>
                  <feFuncR type="linear" slope="1.2" intercept="0.05" />
                  <feFuncG type="linear" slope="1.7" intercept="0.12" />
                  <feFuncB type="linear" slope="0.92" intercept="0" />
                </feComponentTransfer>
              </filter>
              <filter id="galapagos-light-active" x="-35%" y="-35%" width="170%" height="170%">
                <feComponentTransfer>
                  <feFuncR type="linear" slope="1.45" intercept="0.08" />
                  <feFuncG type="linear" slope="1.9" intercept="0.16" />
                  <feFuncB type="linear" slope="0.8" intercept="0" />
                </feComponentTransfer>
              </filter>
              <pattern
                id="galapagos-topo-pattern"
                patternUnits="userSpaceOnUse"
                x="0"
                y="0"
                width="300"
                height="300"
              >
                <image
                  href={galapagosImgUrl}
                  x="0"
                  y="0"
                  width="300"
                  height="300"
                  preserveAspectRatio="none"
                  style={{ filter: "brightness(1.18) contrast(1.1) saturate(1.25)" }}
                />
              </pattern>
            </defs>

            <Geographies geography={galapagosGeography}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const galapagosActive = galapagosRegion?.id === activeProjectId;
                  const isLitStage = isolatedStage === "lit";
                  const isIsolatedStage = isolatedStage === "isolated";
                  const fill = "url(#galapagos-topo-pattern)";
                  const stroke = isIsolatedStage
                    ? galapagosActive
                      ? "#6B3E1F"
                      : "rgba(107, 62, 31, 0.55)"
                    : galapagosRegion
                      ? galapagosActive || isLitStage
                        ? "#B7D84B"
                        : "#75B346"
                      : "rgba(255, 255, 255, 0.4)";

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isIsolatedStage ? (galapagosActive ? 2.8 : 2) : galapagosRegion ? (galapagosActive || isLitStage ? 3.6 : 3) : 0.5}
                      filter={isIsolatedStage ? undefined : galapagosRegion ? (galapagosActive || isLitStage ? "url(#galapagos-light-active)" : "url(#galapagos-light)") : undefined}
                      style={{
                        outline: "none",
                        pointerEvents: "none",
                      }}
                    />
                  );
                })
              }
            </Geographies>

            {/* Pin blanco de ubicación para Galápagos */}
            {isolatedStage !== "isolated" && galapagosProject && (
              <Marker
                coordinates={[galapagosProject.lng, galapagosProject.lat]}
                onClick={() => onSelectProject(galapagosProject)}
                className="cursor-pointer group"
              >
                <PinGlyph
                  selected={activeProjectId === "galapagos"}
                  scale={((activeProjectId === "galapagos" ? 1.24 : 0.96) * GALAPAGOS_PIN_BOOST) / galapagosInsetScale}
                />
              </Marker>
            )}
            {isolatedStage !== "isolated" &&
              continentProjects.flatMap((proj) =>
                (proj.extraPins ?? [])
                  .filter((pin) => pin.lng <= GALAPAGOS_MAX_LNG)
                  .map((pin) => (
                    <Marker
                      key={`${proj.id}-${pin.lng}-${pin.lat}`}
                      coordinates={[pin.lng, pin.lat]}
                      onClick={() => onSelectProject(proj)}
                      className="cursor-pointer"
                    >
                      <PinGlyph
                        selected={activeProjectId === proj.id}
                        scale={((activeProjectId === proj.id ? 1.24 : 0.96) * GALAPAGOS_PIN_BOOST) / galapagosInsetScale}
                      />
                    </Marker>
                  ))
              )}
            {scatterPins?.filter((pin) => pin.lng <= -84).map((pin) => (
              <Marker key={pin.id} coordinates={[pin.lng, pin.lat]}>
                <circle r={5} fill="#E6D3B8" opacity={0.5} style={{ animation: "fadeOnly 0.55s ease both" }} />
                <circle r={2.6} fill="#F7F2E6" stroke="#6B3E1F" strokeWidth={0.8} />
              </Marker>
            ))}
          </ComposableMap>
        </div>

      </div>

      {showLegend && (
      <div className="flex flex-wrap items-center justify-center gap-6 pt-2 text-xs font-semibold text-neutral-600">
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-[#75B346]" />
          <span>Costa &amp; Bosques</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-[#C97B3F]" />
          <span>Cordillera de los Andes</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-3 h-3 bg-[#2E6B3F]" />
          <span>Amazonía</span>
        </div>
      </div>
      )}

    </div>
  );
}

export interface IsolatedProvinceItem {
  id: string;
  title: string;
  province: string;
  subtitle: string;
  pins: { id: string; lng: number; lat: number }[];
}

/** Miniatura 2D: solo la provincia recortada (textura + máscara), sin el país entero. */
export function ProvinceCropMiniMap({ province }: { province: string }) {
  const key = normalizeName(province).replace(/[^a-z]/g, "");
  const id = key.includes("galapagos") ? "galapagos" : key.includes("pichincha") ? "pichincha" : "loja";
  const texVer = id === "galapagos" ? "5" : "1";
  const aspect =
    id === "pichincha" ? 1.53 : id === "galapagos" ? 1.26 : 0.98;

  return (
    <div
      className="relative w-[5.5rem] sm:w-[6.75rem] shrink-0 select-none drop-shadow-[0_6px_12px_rgba(20,43,31,0.18)]"
      style={{ aspectRatio: `${aspect}` }}
    >
      <img
        src={`/terrain/${id}-texture.jpg?v=${texVer}`}
        alt={province}
        className="h-full w-full object-cover"
        style={{
          WebkitMaskImage: `url(/terrain/${id}-mask.png?v=${texVer})`,
          maskImage: `url(/terrain/${id}-mask.png?v=${texVer})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
        }}
        draggable={false}
      />
    </div>
  );
}

export function EcuadorMiniLocatorMap({
  activeProvince,
  uid = "default",
}: {
  activeProvince: string;
  uid?: string;
}) {
  const continentImgUrl = getImgSrc(ecuadorReliefImg);
  const galapagosImgUrl = getImgSrc(galapagosReliefImg);
  const normActive = normalizeName(activeProvince);
  const isGalapagosActive = normActive.includes("galapagos");
  const bwId = `mini-bw-${uid}`;
  const colorId = `mini-color-${uid}`;
  const topoId = `mini-topo-pattern-${uid}`;
  const galaId = `mini-galapagos-pattern-${uid}`;

  return (
    <div className="relative w-36 sm:w-44 aspect-[1.04/1] shrink-0 select-none">
      <ComposableMap
        width={800}
        height={760}
        projection="geoMercator"
        projectionConfig={{
          center: [-78.55, -1.68],
          scale: 6150,
        }}
        className="h-full w-full overflow-visible"
      >
        <defs>
          <filter id={bwId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="saturate" values="0" />
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.05" intercept="0.04" />
              <feFuncG type="linear" slope="1.05" intercept="0.04" />
              <feFuncB type="linear" slope="1.05" intercept="0.04" />
            </feComponentTransfer>
          </filter>
          <filter id={colorId} colorInterpolationFilters="sRGB">
            <feComponentTransfer>
              <feFuncR type="linear" slope="1.15" intercept="0.04" />
              <feFuncG type="linear" slope="1.55" intercept="0.08" />
              <feFuncB type="linear" slope="0.88" intercept="0" />
            </feComponentTransfer>
          </filter>
          <pattern id={topoId} patternUnits="userSpaceOnUse" x="0" y="0" width="800" height="760">
            <image href={continentImgUrl} x="0" y="0" width="800" height="760" preserveAspectRatio="none" />
          </pattern>
        </defs>
        <Geographies geography={continentGeography}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const pName = String((geo.properties as { name?: string } | undefined)?.name ?? "");
              const active = !isGalapagosActive && normalizeName(pName) === normActive;
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={`url(#${topoId})`}
                  filter={active ? `url(#${colorId})` : `url(#${bwId})`}
                  stroke={active ? "#2E6B3F" : "rgba(20, 43, 31, 0.25)"}
                  strokeWidth={active ? 3.2 : 0.9}
                  style={{
                    outline: "none",
                    pointerEvents: "none",
                    opacity: active ? 1 : 0.45,
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      <div className="absolute top-[4%] left-[2%] w-[28%] aspect-square">
        <ComposableMap
          width={300}
          height={300}
          projection="geoMercator"
          projectionConfig={{
            center: [-90.5, -0.55],
            scale: 6600,
          }}
          className="h-full w-full overflow-visible"
        >
          <defs>
            <pattern id={galaId} patternUnits="userSpaceOnUse" x="0" y="0" width="300" height="300">
              <image href={galapagosImgUrl} x="0" y="0" width="300" height="300" preserveAspectRatio="none" />
            </pattern>
          </defs>
          <Geographies geography={galapagosGeography}>
            {({ geographies }) =>
              geographies.map((geo) => (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={`url(#${galaId})`}
                  filter={isGalapagosActive ? `url(#${colorId})` : `url(#${bwId})`}
                  stroke={isGalapagosActive ? "#2E6B3F" : "rgba(20, 43, 31, 0.25)"}
                  strokeWidth={isGalapagosActive ? 4 : 1}
                  style={{
                    outline: "none",
                    pointerEvents: "none",
                    opacity: isGalapagosActive ? 1 : 0.45,
                  }}
                />
              ))
            }
          </Geographies>
        </ComposableMap>
      </div>
    </div>
  );
}

export function ProvinceReliefGraphic({
  item,
  isActive,
  large = false,
  onSelect,
  highlightPinIndex = null,
  pinImageSrc = null,
  pinImageAlt = "",
}: {
  item: IsolatedProvinceItem;
  isActive: boolean;
  large?: boolean;
  onSelect?: () => void;
  highlightPinIndex?: number | null;
  pinImageSrc?: string | null;
  pinImageAlt?: string;
}) {
  return (
    <ProvinceTerrain3D
      item={item}
      isActive={isActive}
      large={large}
      onSelect={onSelect}
      highlightPinIndex={highlightPinIndex}
      pinImageSrc={pinImageSrc}
      pinImageAlt={pinImageAlt}
    />
  );
}

export function IsolatedProvincesRow({
  items,
  activeId,
  onSelect,
}: {
  items: IsolatedProvinceItem[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-10 overflow-visible md:grid-cols-3 md:gap-8">
      {items.map((item) => {
        const isActive = activeId === item.id;
        return (
          <div
            key={item.id}
            className={`group flex flex-col items-center overflow-visible text-center transition-transform duration-500 ${
              isActive ? "scale-[1.04]" : "hover:scale-[1.03]"
            }`}
          >
            {/* Click corto = detalle; arrastre = girar 3D (sin disparar detalle) */}
            <ProvinceReliefGraphic item={item} isActive={isActive} onSelect={() => onSelect(item.id)} />
            <button
              type="button"
              onClick={() => onSelect(item.id)}
              className="mt-2 cursor-pointer"
            >
              <p className={`text-xl font-extrabold ${isActive ? "text-[#142b1f]" : "text-[#6B3E1F]"}`}>
                {item.title}
              </p>
              <p className="mt-0.5 max-w-xs text-xs text-[#6B3E1F]/80">{item.subtitle}</p>
            </button>
          </div>
        );
      })}
    </div>
  );
}
