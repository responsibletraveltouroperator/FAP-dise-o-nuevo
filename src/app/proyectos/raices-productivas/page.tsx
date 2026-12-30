"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import type { MapProject } from "@/components/EcuadorMap";

const accionVivero = "/imagenes/Acciones%20FAP/IMG_4037.webp";
const accionViajeros = "/imagenes/Acciones%20FAP/_MG_0083.webp";
const accionEmpresas = "/imagenes/Acciones%20FAP/IMG_6511.webp";
const accionPuce = "/imagenes/Acciones%20FAP/IMG_4030.webp";
const accionMilArboles = "/imagenes/Acciones%20FAP/IMG_1197.webp";
const accionScalesia = "/imagenes/Acciones%20FAP/_MG_0056.webp";
const accionOffset = "/imagenes/Acciones%20FAP/_MG_0022.webp";
const accionLoja1 = "/imagenes/Acciones%20FAP/IMG_4102.webp";
const accionLoja2 = "/imagenes/Acciones%20FAP/IMG_1029.webp";
const accionPichincha1 = "/imagenes/Acciones%20FAP/_MG_0057.webp";
const accionPichincha2 = "/imagenes/Acciones%20FAP/IMG_1207.webp";
const accionGalapagos1 = "/imagenes/Acciones%20FAP/IMG_6317.webp";
const accionGalapagos2 = "/imagenes/Acciones%20FAP/IMG-20250301-WA0016.webp";

const EcuadorMap = dynamic(() => import("@/components/EcuadorMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full aspect-[1.06/1] max-w-[780px] bg-[#E6D3B8] flex items-center justify-center text-sm font-bold text-[#6B3E1F] animate-pulse">
      Cargando regiones de siembra...
    </div>
  ),
});

const ProvinceReliefGraphic = dynamic(
  () => import("@/components/EcuadorMap").then((mod) => mod.ProvinceReliefGraphic),
  { ssr: false }
);
const EcuadorMiniLocatorMap = dynamic(
  () => import("@/components/EcuadorMap").then((mod) => mod.EcuadorMiniLocatorMap),
  { ssr: false }
);
function getImageSrc(img: string | { src: string }): string {
  return typeof img === "string" ? img : img.src;
}

function ArrowUpRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17L17 7M7 7h10v10" />
    </svg>
  );
}

type ModalidadId = "b2c" | "viajeros" | "b2b";

const modalidades: {
  id: ModalidadId;
  index: string;
  kicker: string;
  title: string;
  fullLead: string;
  fullAccent: string;
  line: string;
  accent: string;
}[] = [
  {
    id: "b2c",
    index: "01",
    kicker: "Personas y regalos",
    title: "Adopción individual",
    fullLead: "Adopción individual o ",
    fullAccent: "regalo perdurable",
    line: "Un árbol con certificado, foto y coordenada.",
    accent: "#75B346",
  },
  {
    id: "viajeros",
    index: "02",
    kicker: "Turismo sostenible",
    title: "Viajeros y offset",
    fullLead: "Viajeros y ",
    fullAccent: "turismo sostenible",
    line: "La huella del viaje se convierte en siembra.",
    accent: "#2E6B3F",
  },
  {
    id: "b2b",
    index: "03",
    kicker: "Empresas",
    title: "Programas corporativos",
    fullLead: "Programas ",
    fullAccent: "corporativos",
    line: "Lotes, jornadas y reportes de impacto.",
    accent: "#6B3E1F",
  },
];

/** Título grande: aparición letra por letra (lead + acento mostaza). */
function LetterRevealTitle({
  lead,
  accent,
  animateKey,
  size = "lg",
  align = "center",
  accentColor = "#E3A72F",
}: {
  lead: string;
  accent: string;
  animateKey: string;
  size?: "xl" | "lg" | "md";
  align?: "center" | "left";
  accentColor?: string;
}) {
  const chars = [...lead, ...accent];
  const accentStart = lead.length;
  const Tag = size === "md" ? "h3" : "h2";
  const sizeClass =
    size === "xl"
      ? "text-4xl sm:text-5xl lg:text-6xl"
      : size === "lg"
        ? "text-3xl sm:text-4xl lg:text-5xl"
        : "text-2xl sm:text-3xl lg:text-[2rem]";
  return (
    <Tag
      key={animateKey}
      className={`${align === "center" ? "text-center px-4" : "text-left px-0"} ${sizeClass} font-extrabold leading-tight text-[#142b1f]`}
      aria-label={`${lead}${accent}`}
    >
      {chars.map((ch, i) => (
        <span
          key={`${animateKey}-${i}`}
          className="inline-block opacity-0 animate-fade-only"
          style={{
            animationDelay: `${i * 28}ms`,
            animationFillMode: "forwards",
            color: i >= accentStart && accent ? accentColor : "#142b1f",
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </Tag>
  );
}

const plantedZones: (MapProject & { detail: string; species: string; short: string })[] = [
  {
    id: "galapagos",
    name: "Galápagos (Santa Cruz)",
    short: "Galápagos",
    category: "proyectos",
    place: "Santa Cruz, Galápagos",
    tag: "Control de invasoras & Scalesia",
    lng: -90.31,
    lat: -0.74,
    detail: "Perímetro de restauración insular con control de especies invasoras y siembra vivencial de Scalesia.",
    species: "Scalesia pedunculata",
  },
  {
    id: "loja-fincas",
    name: "Loja (Fincas y Vivero Escolar)",
    short: "Loja",
    category: "proyectos",
    place: "Loja / Quilanga",
    tag: "Meta ~1.400 ha afectadas",
    lng: -79.4,
    lat: -4.25,
    detail: "Recuperación de bosques afectados por tala e incendios junto a fincas locales y la U.E. Lic. Miguel Antoliano Salinas Jaramillo.",
    species: "Especies nativas andinas",
  },
  {
    id: "pichincha-zonas",
    name: "Pichincha (Varias Zonas)",
    short: "Pichincha",
    category: "empresas",
    place: "Pichincha",
    tag: "Jornadas presenciales B2B",
    lng: -78.4678,
    lat: -0.1807,
    detail: "Cobertura nacional para jornadas corporativas presenciales, team building sostenible y seguimiento técnico.",
    species: "Bosque protector altoandino",
  },
];

const highlightRegions = [
  { id: "galapagos", province: "Galápagos" },
  { id: "loja-fincas", province: "Loja" },
  { id: "pichincha-zonas", province: "Pichincha" },
];

type MapPin = { id: string; lng: number; lat: number };

function cluster(id: string, lng: number, lat: number, count: number, spread: number): MapPin[] {
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2;
    const ring = index % 2 === 0 ? spread : spread * 0.55;
    return {
      id: `${id}-${index}`,
      lng: lng + Math.cos(angle) * ring,
      lat: lat + Math.sin(angle) * ring * 0.7,
    };
  });
}

const allTimelineMilestones: {
  id: string;
  year: number;
  date: string;
  title: string;
  summary: string;
  details: [string, string, string];
  metric: string;
  zoneId: string;
  pins: MapPin[];
  img: string | { src: string };
}[] = [
  {
    id: "pichincha-loja-cafe-2025",
    year: 2025,
    date: "2025 · Reforestación",
    title: "Zonas de Pichincha y Loja\nreforestadas / 200 plantas de café",
    summary: "Zonas de Pichincha y Loja reforestadas junto con la donación de 200 plantas de café.",
    details: [
      "Durante 2025 se intervinieron zonas prioritarias de Pichincha y Loja con jornadas de reforestación.",
      "Se realizó la donación de 200 plantas de café para fortalecer sistemas agroforestales locales.",
      "Cada acción quedó articulada con las familias y fincas participantes en territorio.",
    ],
    metric: "200 plantas de café",
    zoneId: "loja-fincas",
    pins: [
      ...cluster("2025-loja", -79.4, -4.25, 5, 0.22),
      ...cluster("2025-pichincha", -78.47, -0.18, 4, 0.16),
    ],
    img: accionVivero,
  },
  {
    id: "alianzas-2025",
    year: 2025,
    date: "2025 · Alianzas",
    title: "Trabajo con 9\norganizaciones aliadas",
    summary: "Articulación territorial junto a 9 organizaciones aliadas para ampliar el impacto de siembra.",
    details: [
      "En 2025 consolidamos el trabajo colaborativo junto a 9 organizaciones aliadas.",
      "Sumamos esfuerzos técnicos, logísticos y comunitarios en las distintas zonas de acción.",
      "Esta red permitió multiplicar jornadas de restauración y seguimiento en campo.",
    ],
    metric: "9 organizaciones aliadas",
    zoneId: "pichincha-zonas",
    pins: cluster("alianzas-2025", -78.47, -0.18, 5, 0.18),
    img: accionPichincha1,
  },
  {
    id: "arboles-2025",
    year: 2025,
    date: "2025 · Cierre anual",
    title: "2854 árboles plantados\nen el año",
    summary: "Cerramos el 2025 con 2.854 árboles plantados en territorio gracias al apoyo comunitario.",
    details: [
      "A lo largo de 2025 se alcanzaron 2.854 árboles plantados en nuestras zonas de restauración.",
      "Cada jornada contó con acompañamiento técnico para asegurar la adaptación de las especies.",
      "Las siembras fortalecen corredores ecológicos y recuperación de suelos en Ecuador.",
    ],
    metric: "2.854 árboles",
    zoneId: "",
    pins: [
      ...cluster("mil-loja", -79.4, -4.25, 7, 0.32),
      ...cluster("mil-pichincha", -78.47, -0.18, 7, 0.2),
      ...cluster("mil-galapagos", -90.35, -0.64, 5, 0.12),
    ],
    img: accionMilArboles,
  },
  {
    id: "memorias-2026",
    year: 2026,
    date: "2026 · Adopciones",
    title: "Árboles destinados a nacimientos,\ncumpleaños y memorias",
    summary: "Árboles dedicados a celebrar nacimientos, cumpleaños y mantener vivas memorias significativas.",
    details: [
      "En 2026 impulsamos adopciones simbólicas dedicadas a nacimientos, cumpleaños y memorias.",
      "Cada árbol representa un homenaje vivo que contribuye directamente a la restauración.",
      "Las personas reciben el respaldo de su aporte vinculado a un árbol real en territorio.",
    ],
    metric: "Nacimientos y memorias",
    zoneId: "galapagos",
    pins: cluster("memorias-2026", -90.35, -0.64, 6, 0.1),
    img: accionViajeros,
  },
  {
    id: "vivero-raiz-segura-2026",
    year: 2026,
    date: "2026 · Vivero",
    title: "Trabajo junto a un nuevo\nvivero “Raíz Segura”",
    summary: "Alianza y trabajo conjunto con el nuevo vivero “Raíz Segura” para producción de plántulas.",
    details: [
      "Iniciamos trabajo junto al nuevo vivero “Raíz Segura” para fortalecer la producción vegetal.",
      "El vivero abastece plántulas adaptadas a las condiciones locales de cada zona de siembra.",
      "Asegura continuidad y calidad en la preparación de material nativo para nuevas jornadas.",
    ],
    metric: "Vivero Raíz Segura",
    zoneId: "loja-fincas",
    pins: cluster("raiz-segura", -79.32, -4.18, 5, 0.14),
    img: accionLoja1,
  },
  {
    id: "arboles-2026",
    year: 2026,
    date: "2026 · Avance anual",
    title: "955 árboles plantados\nen el año",
    summary: "En 2026 sumamos 955 árboles plantados en territorio con seguimiento técnico continuo.",
    details: [
      "Durante 2026 se han plantado 955 árboles en las zonas activas de restauración.",
      "Cada árbol continúa integrado al monitoreo técnico y cuidado comunitario.",
      "Seguimos sumando nuevas hectáreas recuperadas junto a adoptantes y aliados.",
    ],
    metric: "955 árboles",
    zoneId: "",
    pins: [
      { id: "2026-loja", lng: -79.4, lat: -4.25 },
      { id: "2026-pichincha", lng: -78.47, lat: -0.18 },
      { id: "2026-galapagos", lng: -90.35, lat: -0.64 },
    ],
    img: accionOffset,
  },
];

const timelineYears = Array.from(new Set(allTimelineMilestones.map((m) => m.year))).sort((a, b) => a - b);

const allPlantedPins: MapPin[] = [
  ...cluster("base-loja", -79.4, -4.25, 9, 0.34),
  ...cluster("base-pichincha", -78.47, -0.18, 8, 0.22),
  ...cluster("base-galapagos", -90.35, -0.64, 7, 0.13),
];

const zoneGallery: Record<string, { img: string | { src: string }; alt: string }[]> = {
  "loja-fincas": [
    { img: accionLoja1, alt: "Recuperación en Loja" },
    { img: accionVivero, alt: "Vivero en Loja" },
    { img: accionLoja2, alt: "Jornada en Loja" },
  ],
  "pichincha-zonas": [
    { img: accionPichincha1, alt: "Jornada en Pichincha" },
    { img: accionPichincha2, alt: "Equipo en Pichincha" },
    { img: accionEmpresas, alt: "Siembra en Pichincha" },
  ],
  galapagos: [
    { img: accionGalapagos1, alt: "Siembra en Galápagos" },
    { img: accionScalesia, alt: "Plántula en Galápagos" },
    { img: accionGalapagos2, alt: "Territorio en Galápagos" },
  ],
};

const TIMELINE_VISIBLE = 3;

const guarantees = [
  {
    index: "01",
    kicker: "Hidrokeeper",
    title: "Polímero biodegradable",
    text: "Retención de agua y nutrientes en las raíces desde la siembra.",
  },
  {
    index: "02",
    kicker: "Cuidado a 5 años",
    title: "Supervivencia garantizada",
    text: "Monitoreo, limpieza de malezas y resiembra durante los primeros 5 años.",
  },
  {
    index: "03",
    kicker: "Economía popular",
    title: "Gestión comunitaria",
    text: "Mano de obra y viveros gestionados por las comunidades locales.",
  },
];

/** Orden: primero las 2 cifras, luego los 3 textos de garantía (sin numeración). */
const HERO_RIGHT_SLIDES = [
  {
    kicker: "Fijación por hectárea",
    title: "~4 a 8 ton CO₂/año",
    text: "Bosque nuevo fija ~4 ton/año. Uno establecido llega a ~8.",
  },
  {
    kicker: "Referencia de escala",
    title: "2.500 árboles",
    text: "Equivalen a 416.6 toneladas métricas compensadas.",
  },
  ...guarantees.map((g) => ({
    kicker: g.kicker,
    title: g.title,
    text: g.text,
  })),
];

function SvgIcon({ children }: { children: ReactNode }) {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

function IconPin() {
  return <SvgIcon><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.2" /></SvgIcon>;
}
function IconCoin() {
  return <SvgIcon><ellipse cx="12" cy="7" rx="7" ry="3" /><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5" /></SvgIcon>;
}
function IconBadge() {
  return <SvgIcon><circle cx="12" cy="9" r="5" /><path d="M9 13.5 8 21l4-2 4 2-1-7.5" /></SvgIcon>;
}
function AdoptIcon({ name }: { name: string }) {
  return <img src={`/imagenes/logos/adoptaunarbol/${name}.webp?v=3`} alt="" aria-hidden />;
}

function IconCamera() {
  return <SvgIcon><path d="M4 8h3l2-2h6l2 2h3v11H4z" /><circle cx="12" cy="13" r="3" /></SvgIcon>;
}
function IconTree() {
  return <SvgIcon><path d="M12 21V11M12 13c-4 0-6-2.2-6-4.5S9 4 12 7c3-3 6-.2 6 1.5S16 13 12 13z" /></SvgIcon>;
}
function IconSchool() {
  return <SvgIcon><path d="M3 10 12 5l9 5-9 5zM7 12v5c0 1 2.2 2.5 5 2.5s5-1.5 5-2.5v-5" /></SvgIcon>;
}
function IconLeaf() {
  return <SvgIcon><path d="M5 19C5 11 11 4 20 4 20 13 13 19 5 19z" /><path d="M9 15c2-2 4-5 6-8" /></SvgIcon>;
}
function IconHand() {
  return <SvgIcon><path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V12M11 11V5.5a1.5 1.5 0 0 1 3 0V12M14 11.5V7.5a1.5 1.5 0 0 1 3 0V14c0 4-2 6.5-6 6.5-3 0-5-2-5.5-4L4 14.5a1.5 1.5 0 0 1 2.2-2L8 14" /></SvgIcon>;
}
function IconBuilding() {
  return <SvgIcon><path d="M4 20h16M6 20V6l6-3 6 3v14M10 10h.01M14 10h.01M10 14h.01M14 14h.01" /></SvgIcon>;
}
function IconChart() {
  return <SvgIcon><path d="M4 19h16M7 16v-4M12 16V8M17 16v-6" /></SvgIcon>;
}
function IconScale() {
  return <SvgIcon><path d="M12 4v16M8 20h8M12 6l6 3-6 3-6-3z" /></SvgIcon>;
}

type FactItem = {
  id: string;
  icon: ReactNode;
  label: string;
  text: string;
  onMapClick?: () => void;
};

const CAROUSEL_VISIBLE = 3;

/**
 * Tarjetas de ícono en fila. Solo la del centro muestra su texto; las de los lados quedan con ícono y título.
 * Con más de 3, la fila avanza sola en bucle; con 3 o menos, la fila queda fija y lo que rota es la tarjeta destacada.
 */
const CAROUSEL_TEXT_TOP = 68;
const CAROUSEL_LABEL_BOTTOM = 126;
const CAROUSEL_EASE = "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";

function IconCarousel({ items }: { items: FactItem[] }) {
  const loops = items.length > CAROUSEL_VISIBLE;
  const track = loops ? [...items, ...items.slice(0, CAROUSEL_VISIBLE)] : items;
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const [cardHeight, setCardHeight] = useState(CAROUSEL_LABEL_BOTTOM);

  useLayoutEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const texts = [...el.querySelectorAll<HTMLElement>("[data-card-text]")];
      const tallest = Math.max(0, ...texts.map((t) => t.offsetHeight));
      setCardHeight(Math.max(CAROUSEL_LABEL_BOTTOM, CAROUSEL_TEXT_TOP + tallest));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items]);

  useEffect(() => {
    if (items.length < 2 || paused) return;
    const timer = setInterval(() => {
      setAnimate(true);
      setIndex((i) => (loops ? i + 1 : (i + 1) % items.length));
    }, 3800);
    return () => clearInterval(timer);
  }, [loops, paused, items.length]);

  useEffect(() => {
    if (animate) return;
    const frame = requestAnimationFrame(() => setAnimate(true));
    return () => cancelAnimationFrame(frame);
  }, [animate]);

  const centerTrackIndex = loops ? index + 1 : index;
  const activeDot = centerTrackIndex % items.length;

  const goNext = () => {
    setAnimate(true);
    setIndex((i) => (loops ? Math.min(i + 1, items.length) : (i + 1) % items.length));
  };
  const goPrev = () => {
    if (!loops) {
      setIndex((i) => (i - 1 + items.length) % items.length);
      return;
    }
    if (index > 0) {
      setAnimate(true);
      setIndex(index - 1);
      return;
    }
    // Salto invisible al clon del final y luego un paso animado hacia atrás.
    setAnimate(false);
    setIndex(items.length);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setAnimate(true);
        setIndex(items.length - 1);
      }),
    );
  };

  const arrowClass =
    "flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center text-[#2E6B3F]/70 transition-colors hover:text-[#142b1f]";

  return (
    <div className="mt-4" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <div className="flex items-center gap-1">
      <button type="button" aria-label="Anterior" onClick={goPrev} className={arrowClass}>
        <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>
      <div className="min-w-0 flex-1 overflow-hidden">
        <div
          ref={trackRef}
          className={`flex ${animate ? "transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]" : "transition-none"}`}
          style={{ transform: loops ? `translateX(-${(index * 100) / CAROUSEL_VISIBLE}%)` : undefined }}
          onTransitionEnd={(event) => {
            if (event.target !== event.currentTarget) return;
            if (loops && index >= items.length) {
              setAnimate(false);
              setIndex(0);
            }
          }}
        >
          {track.map((item, i) => {
            const isCenter = i === centerTrackIndex;
            return (
              <div key={`${item.id}-${i}`} className="shrink-0 px-2" style={{ width: `${100 / CAROUSEL_VISIBLE}%` }}>
                <div className="relative text-center" style={{ height: cardHeight }}>
                  <div className="absolute inset-x-0 top-1 flex justify-center">
                    <span
                      className={`flex h-24 w-24 origin-top items-center justify-center rounded-full bg-[#2E6B3F]/10 text-[#2E6B3F] has-[img]:bg-transparent [&_svg]:h-12 [&_svg]:w-12 [&_img]:h-24 [&_img]:w-24 [&_img]:max-w-none [&_img]:object-contain ${CAROUSEL_EASE}`}
                      style={{ transform: `scale(${isCenter ? 0.66 : 1})` }}
                    >
                      {item.icon}
                    </span>
                  </div>
                  <p
                    className={`absolute inset-x-0 top-[108px] text-[11px] font-bold uppercase tracking-[0.14em] text-[#142b1f]/60 ${CAROUSEL_EASE} ${
                      isCenter ? "pointer-events-none -translate-y-1 opacity-0" : "translate-y-0 opacity-100 delay-150"
                    }`}
                  >
                    {item.label}
                  </p>
                  <div
                    data-card-text
                    style={{ top: CAROUSEL_TEXT_TOP }}
                    className={`absolute inset-x-0 ${CAROUSEL_EASE} ${
                      isCenter ? "translate-y-0 opacity-100 delay-200" : "pointer-events-none translate-y-2 opacity-0"
                    }`}
                  >
                    <p className="text-[13px] leading-snug text-[#142b1f]">{item.text}</p>
                    {item.onMapClick ? (
                      <button
                        type="button"
                        onClick={item.onMapClick}
                        className="mt-2 text-[10px] font-bold uppercase tracking-wider text-[#2E6B3F] cursor-pointer hover:underline"
                      >
                        Ver en el mapa
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      <button type="button" aria-label="Siguiente" onClick={goNext} className={arrowClass}>
        <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M9 5l7 7-7 7" />
        </svg>
      </button>
      </div>
      <div className="mt-2 flex justify-center gap-1.5">
        {items.map((item, i) => (
          <span
            key={item.id}
            className={`h-1.5 rounded-full transition-all duration-300 ${i === activeDot ? "w-5 bg-[#2E6B3F]" : "w-1.5 bg-[#142b1f]/20"}`}
          />
        ))}
      </div>
    </div>
  );
}

const compactField =
  "w-full px-3.5 py-2.5 bg-white/70 border border-[#142b1f]/15 text-[#142b1f] text-sm focus:outline-none focus:border-[#142b1f]/40";

function FormField({ label, className = "", children }: { label: string; className?: string; children: ReactNode }) {
  return (
    <label className={`flex flex-col gap-1 ${className}`}>
      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#2E6B3F]">{label}</span>
      {children}
    </label>
  );
}

const growingTextarea = `${compactField} min-h-[48px] flex-1 resize-none`;
const formGrid = "flex flex-1 flex-col gap-2.5";
const messageRow = "flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-end";

function SubmitButton({ children }: { children: ReactNode }) {
  return (
    <button
      type="submit"
      className="inline-flex cursor-pointer items-center justify-center gap-2 bg-[#142b1f] px-5 py-2.5 text-sm font-extrabold uppercase tracking-wider text-white transition-colors hover:bg-[#1e3d2d]"
    >
      {children}
      <ArrowUpRight className="h-4 w-4" />
    </button>
  );
}

function ModalidadCopy({
  modalidadId,
  titleAnimKey,
  intro,
  facts,
  form,
}: {
  modalidadId: ModalidadId;
  titleAnimKey: number;
  intro: string;
  facts: FactItem[];
  form: ReactNode;
}) {
  const meta = modalidades.find((m) => m.id === modalidadId)!;
  return (
    <div className="flex h-full min-h-0 flex-col">
      <LetterRevealTitle lead={meta.fullLead} accent={meta.fullAccent} animateKey={`${modalidadId}-${titleAnimKey}`} size="md" align="left" />
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#3b473f] sm:text-base">
        {meta.line} {intro}
      </p>
      <IconCarousel items={facts} />
      <div className="mt-4 flex flex-1 flex-col border-t border-[#142b1f]/12 pt-4">
        <div className="flex w-full flex-1 flex-col lg:px-[35px]">{form}</div>
      </div>
    </div>
  );
}

function Photo({ src, alt, className = "" }: { src: string | { src: string }; alt: string; className?: string }) {
  return (
    <div
      className={`relative aspect-[4/3] w-full overflow-hidden lg:aspect-auto lg:h-full lg:min-h-[calc(64vh+40px)] lg:max-h-[calc(64vh+40px)] ${className}`}
    >
      <img src={getImageSrc(src)} alt={alt} className="absolute inset-0 h-full w-full object-cover object-center" />
    </div>
  );
}

function AdopcionBlock({ onMap, titleAnimKey }: { onMap: (zoneId: string) => void; titleAnimKey: number }) {
  const [sent, setSent] = useState(false);
  const [qty, setQty] = useState(1);
  const co2 = (Math.max(1, qty) * 0.16664).toFixed(2);

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-0 lg:min-h-[calc(64vh+40px)]">
      <Photo src={accionVivero} alt="Plántula en vivero" />
      <div className="flex h-full min-h-0 flex-col px-6 py-8 sm:px-10 lg:px-14 lg:py-7">
        <ModalidadCopy
          modalidadId="b2c"
          titleAnimKey={titleAnimKey}
          intro="Para quien restaura el país de forma directa o entrega un regalo con vida y trazabilidad real."
          facts={[
            { id: "territorios", icon: <AdoptIcon name="territorio" />, label: "Territorios", text: "Loja y Galápagos.", onMapClick: () => onMap("loja-fincas") },
            { id: "costo", icon: <AdoptIcon name="costo" />, label: "Costo", text: "$20 USD por árbol: semilla, vivero, traslado, siembra y cuidado." },
            { id: "certificado", icon: <AdoptIcon name="certificado" />, label: "Certificado", text: "Virtual, personalizado y con el nombre de quien adopta." },
            { id: "fotografia", icon: <AdoptIcon name="fotografia" />, label: "Fotografía", text: "Una foto de la especie que quedó sembrada." },
            { id: "mapa", icon: <AdoptIcon name="mapa" />, label: "En el mapa", text: "La coordenada aparece en la web en hasta un mes." },
            { id: "visita", icon: <AdoptIcon name="visita" />, label: "Visita", text: "También puedes ir a ver el árbol en territorio." },
          ]}
          form={
            sent ? (
              <p className="text-sm text-[#6B3E1F]">
                Recibimos tus datos. El equipo escribe a tu correo para cerrar la adopción de {qty} {qty === 1 ? "árbol" : "árboles"}.
              </p>
            ) : (
              <form
                className={formGrid}
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const body = `Nombre: ${data.get("nombre")}\nCorreo: ${data.get("correo")}\nÁrboles: ${qty}\nAporte: $${qty * 20} USD\nNota: ${data.get("nota")}`;
                  window.location.href = `mailto:support@fapecuador.org?subject=${encodeURIComponent(`Adopción de ${qty} árbol(es) FAP`)}&body=${encodeURIComponent(body)}`;
                  setSent(true);
                }}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_7rem]">
                  <FormField label="Nombre">
                    <input required name="nombre" type="text" placeholder="Nombre de quien adopta" className={compactField} />
                  </FormField>
                  <FormField label="Correo">
                    <input required name="correo" type="email" placeholder="tu@correo.com" className={compactField} />
                  </FormField>
                  <FormField label="Árboles">
                    <input
                      required
                      name="cantidad"
                      type="number"
                      min={1}
                      value={qty}
                      onChange={(event) => setQty(Math.max(1, Number(event.target.value) || 1))}
                      className={compactField}
                    />
                  </FormField>
                </div>
                <FormField label="Dedicatoria o mensaje" className="flex-1">
                  <textarea rows={1} name="nota" placeholder="Para quién es el árbol o qué quieres que diga el certificado" className={growingTextarea} />
                </FormField>
                <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-2">
                  <p className="text-sm text-[#6B3E1F]">
                    Aporte <strong className="text-[#542f18]">${qty * 20} USD</strong> · ~{co2} ton CO₂
                  </p>
                  <SubmitButton>Adoptar</SubmitButton>
                </div>
              </form>
            )
          }
        />
      </div>
    </div>
  );
}

function ViajerosBlock({ onMap, titleAnimKey }: { onMap: (zoneId: string) => void; titleAnimKey: number }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-0 lg:min-h-[calc(64vh+40px)]">
      <div className="order-2 flex h-full min-h-0 flex-col px-6 py-7 sm:px-10 lg:order-1 lg:px-12 lg:py-7">
        <ModalidadCopy
          modalidadId="viajeros"
          titleAnimKey={titleAnimKey}
          intro="Para viajeros y operadoras que convierten la huella del trayecto en restauración activa."
          facts={[
            { id: "bosques", icon: <IconTree />, label: "Bosques · Loja", text: "Recuperación de bosques afectados por tala e incendios. Meta ~1.400 ha.", onMapClick: () => onMap("loja-fincas") },
            { id: "vivero", icon: <IconSchool />, label: "Vivero escolar", text: "Vivero e invernadero con la U.E. Miguel Antoliano Salinas Jaramillo, más talleres.", onMapClick: () => onMap("loja-fincas") },
            { id: "scalesia", icon: <IconLeaf />, label: "Scalesia · Santa Cruz", text: "Control de especies invasoras con siembra de Scalesia.", onMapClick: () => onMap("galapagos") },
            { id: "vivencia", icon: <IconHand />, label: "Vivencia", text: "El viajero siembra personalmente su árbol.", onMapClick: () => onMap("galapagos") },
            { id: "respaldo", icon: <IconBadge />, label: "Respaldo externo", text: "Caso de éxito con Responsible Travel y financiamiento de Kimkim." },
          ]}
          form={
            sent ? (
              <p className="text-sm text-[#6B3E1F]">Recibimos tus datos. FAP escribe para coordinar la compensación del viaje.</p>
            ) : (
              <form
                className={formGrid}
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const body = `Nombre: ${data.get("nombre")}\nCorreo: ${data.get("correo")}\nPerfil: ${data.get("perfil")}\nZona: ${data.get("zona")}\nNota: ${data.get("nota")}`;
                  window.location.href = `mailto:support@fapecuador.org?subject=${encodeURIComponent("Compensación de huella de viaje")}&body=${encodeURIComponent(body)}`;
                  setSent(true);
                }}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="Nombre">
                    <input required name="nombre" type="text" placeholder="Tu nombre" className={compactField} />
                  </FormField>
                  <FormField label="Correo">
                    <input required name="correo" type="email" placeholder="tu@correo.com" className={compactField} />
                  </FormField>
                  <FormField label="Perfil">
                    <select name="perfil" className={compactField}>
                      <option value="Viajero">Viajero</option>
                      <option value="Operadora">Operadora</option>
                    </select>
                  </FormField>
                  <FormField label="Zona">
                    <select name="zona" className={compactField}>
                      <option value="Loja">Loja</option>
                      <option value="Santa Cruz">Santa Cruz, Galápagos</option>
                    </select>
                  </FormField>
                </div>
                <div className={messageRow}>
                  <FormField label="Tu viaje" className="flex-1 self-stretch">
                    <textarea rows={1} name="nota" placeholder="Fechas, tamaño del grupo o ruta" className={growingTextarea} />
                  </FormField>
                  <SubmitButton>Compensar el viaje</SubmitButton>
                </div>
              </form>
            )
          }
        />
      </div>
      <Photo src={accionViajeros} alt="Jornada de siembra con viajeros" className="order-1 lg:order-2" />
    </div>
  );
}

function EmpresasBlock({ onMap, titleAnimKey }: { onMap: (zoneId: string) => void; titleAnimKey: number }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="grid grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-0 lg:min-h-[calc(64vh+40px)]">
      <Photo src={accionEmpresas} alt="Jornada corporativa en territorio" />
      <div className="flex h-full min-h-0 flex-col px-6 py-7 sm:px-10 lg:px-12 lg:py-7">
        <ModalidadCopy
          modalidadId="b2b"
          titleAnimKey={titleAnimKey}
          intro="Para organizaciones que compensan su huella, involucran a sus equipos y necesitan metas verificables."
          facts={[
            { id: "sedes", icon: <IconBuilding />, label: "Sedes permanentes", text: "Loja y Galápagos: aportes a distancia o patrocinio de lotes.", onMapClick: () => onMap("galapagos") },
            { id: "cobertura", icon: <IconPin />, label: "Cobertura nacional", text: "Pichincha y otros sectores para jornadas presenciales de siembra.", onMapClick: () => onMap("pichincha-zonas") },
            { id: "beneficios", icon: <IconChart />, label: "Beneficios", text: "Paquetes por colaborador, reportes de impacto y team building." },
          ]}
          form={
            sent ? (
              <p className="text-sm text-[#6B3E1F]">Solicitud registrada. El equipo técnico escribe pronto. También puedes contactar a support@fapecuador.org.</p>
            ) : (
              <form
                className={formGrid}
                onSubmit={(event) => {
                  event.preventDefault();
                  const data = new FormData(event.currentTarget);
                  const body = `Empresa: ${data.get("empresa")}\nCorreo: ${data.get("correo")}\nInterés: ${data.get("interes")}\nNota: ${data.get("nota")}`;
                  window.location.href = `mailto:support@fapecuador.org?subject=${encodeURIComponent("Cotización corporativa FAP")}&body=${encodeURIComponent(body)}`;
                  setSent(true);
                }}
              >
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <FormField label="Empresa">
                    <input required name="empresa" type="text" placeholder="Nombre de la empresa" className={compactField} />
                  </FormField>
                  <FormField label="Correo corporativo">
                    <input required name="correo" type="email" placeholder="nombre@empresa.com" className={compactField} />
                  </FormField>
                  <FormField label="Interés" className="sm:col-span-2">
                    <select name="interes" className={compactField}>
                      <option value="Patrocinio de lotes (Loja / Galápagos)">Patrocinio de lotes (Loja / Galápagos)</option>
                      <option value="Jornada presencial de siembra (Pichincha)">Jornada presencial de siembra (Pichincha)</option>
                      <option value="Paquetes de árboles por colaborador">Paquetes de árboles por colaborador</option>
                    </select>
                  </FormField>
                </div>
                <div className={messageRow}>
                  <FormField label="Meta, equipo o plazo" className="flex-1 self-stretch">
                    <textarea rows={1} required name="nota" placeholder="Cuántos colaboradores, qué meta de compensación y para cuándo" className={growingTextarea} />
                  </FormField>
                  <SubmitButton>Cotizar el programa</SubmitButton>
                </div>
              </form>
            )
          }
        />
      </div>
    </div>
  );
}

type CycleProvince = {
  id: string;
  title: string;
  province: string;
  subtitle: string;
  treesLabel: string;
  speciesLabel: string;
  detail: string;
  pins: MapPin[];
};

/** Relieve de la provincia abierta: el pin activo va rotando y muestra las fotos de esa zona. */
function ProvinceDetailRelief({ item }: { item: CycleProvince }) {
  const gallery = zoneGallery[item.id] ?? [];
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    setStepIndex(0);
    if (gallery.length < 2) return;
    const timer = setInterval(() => setStepIndex((s) => (s + 1) % gallery.length), 2200);
    return () => clearInterval(timer);
  }, [item.id, gallery.length]);

  const shot = gallery[stepIndex];
  return (
    <ProvinceReliefGraphic
      item={item}
      isActive
      large
      highlightPinIndex={stepIndex}
      pinImageSrc={shot ? getImageSrc(shot.img) : null}
      pinImageAlt={shot?.alt ?? ""}
    />
  );
}

/**
 * Ciclo continuo: provincia crece → se ilumina un pin (va cambiando) →
 * foto de Acciones de ESA provincia (nunca se mezcla con otra) → siguiente provincia.
 * Hover también agranda.
 */
function ProvincesCycleShowcase({
  items,
  onSelect,
}: {
  items: CycleProvince[];
  onSelect: (id: string) => void;
}) {
  const [cycleIndex, setCycleIndex] = useState(0);
  const [stepIndex, setStepIndex] = useState(0);
  const active = items[cycleIndex] ?? items[0];
  const gallery = zoneGallery[active.id] ?? [];
  // Pasos = fotos de la provincia (siempre hay imagen desde el paso 0)
  const stepMax = Math.max(1, gallery.length);

  const jumpToProvince = (idx: number) => {
    setCycleIndex(idx);
    setStepIndex(0);
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setStepIndex((s) => {
        if (s + 1 >= stepMax) {
          setCycleIndex((c) => (c + 1) % items.length);
          return 0;
        }
        return s + 1;
      });
    }, 750);
    return () => clearInterval(timer);
  }, [cycleIndex, stepMax, items.length]);

  return (
    <div className="relative py-2">
      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3 md:gap-4 lg:gap-6">
        {items.map((item, idx) => {
          const open = idx === cycleIndex;
          return (
            <div
              key={item.id}
              onMouseEnter={() => {
                if (idx !== cycleIndex) jumpToProvince(idx);
              }}
              className={`group flex min-h-[440px] w-full cursor-pointer flex-col items-center justify-center px-2 py-6 text-center transition-all duration-700 ease-out sm:min-h-[480px] sm:px-3 sm:py-8 ${
                open ? "z-10 opacity-100" : "opacity-70"
              } hover:opacity-100`}
            >
              <div
                className={`relative z-0 w-full max-w-[480px] transition-transform duration-700 ease-out ${
                  open ? "scale-[1.03]" : "scale-100"
                }`}
              >
                <ProvinceReliefGraphic
                  item={item}
                  isActive={open}
                  large
                  highlightPinIndex={open ? stepIndex : null}
                  onSelect={() => onSelect(item.id)}
                />
              </div>

              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className="relative z-20 mt-4 cursor-pointer"
              >
                <p className={`text-xl font-extrabold transition-colors ${open ? "text-[#142b1f]" : "text-[#6B3E1F]"}`}>
                  {item.title}
                </p>
                <p
                  className={`mt-0.5 max-w-xs text-xs text-[#6B3E1F]/85 transition-all duration-500 ${
                    open
                      ? "max-h-16 opacity-100"
                      : "max-h-0 overflow-hidden opacity-0 md:group-hover:max-h-16 md:group-hover:opacity-100"
                  }`}
                >
                  {item.subtitle}
                </p>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function RaicesProductivasPage() {
  const [activeZoneId, setActiveZoneId] = useState<string | null>(null);
  const [statIndex, setStatIndex] = useState(0);
  const [focusIndex, setFocusIndex] = useState(0);
  const [timelineYear, setTimelineYear] = useState<number | "todos">("todos");
  const [yearCurtain, setYearCurtain] = useState(false);
  const yearCurtainTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const timelineMilestones =
    timelineYear === "todos" ? allTimelineMilestones : allTimelineMilestones.filter((m) => m.year === timelineYear);
  const [hoveredHito, setHoveredHito] = useState<string | null>(null);
  const [expandedHito, setExpandedHito] = useState<string | null>(null);
  const [lastExpandedHito, setLastExpandedHito] = useState<string | null>(null);
  const [timelinePaused, setTimelinePaused] = useState(false);
  const [dragDeltaX, setDragDeltaX] = useState(0);
  const [freeScrollPx, setFreeScrollPx] = useState<number | null>(null);
  const dragStartScrollPxRef = useRef(0);
  const [isDraggingTimeline, setIsDraggingTimeline] = useState(false);
  const [activeModalidad, setActiveModalidad] = useState<ModalidadId>("b2c");
  const [modalidadCurtain, setModalidadCurtain] = useState(false);
  const [titleAnimKey, setTitleAnimKey] = useState(0);
  const modalidadCurtainTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragStartXRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);
  const timelineBoxRef = useRef<HTMLDivElement | null>(null);

  const isolatedProvinceItems = [
    {
      id: "loja-fincas",
      title: "Loja",
      province: "Loja",
      subtitle: "Fincas locales y vivero escolar (meta ~1.400 ha).",
      treesLabel: "+450 plántulas · Meta ~1.400 ha",
      speciesLabel: "Especies nativas andinas",
      detail:
        "Recuperación de bosques afectados por tala e incendios junto a fincas locales y la U.E. Lic. Miguel Antoliano Salinas Jaramillo, con aplicación de Hidrokeeper.",
      pins: cluster("row-loja", -79.4, -4.25, 10, 0.36),
    },
    {
      id: "pichincha-zonas",
      title: "Pichincha",
      province: "Pichincha",
      subtitle: "Jornadas corporativas y restauración altoandina.",
      treesLabel: "1.000+ árboles georreferenciados",
      speciesLabel: "Bosque protector altoandino",
      detail:
        "Cobertura para jornadas corporativas presenciales, team building sostenible y seguimiento técnico con monitoreo a 5 años.",
      pins: cluster("row-pichincha", -78.47, -0.18, 9, 0.24),
    },
    {
      id: "galapagos",
      title: "Galápagos",
      province: "Galápagos",
      subtitle: "Santa Cruz: control de invasoras y siembra de Scalesia.",
      treesLabel: "Perímetro insular · Santa Cruz",
      speciesLabel: "Scalesia pedunculata",
      detail:
        "Restauración insular con control de especies invasoras y siembra vivencial donde cada viajero planta su propio árbol.",
      pins: cluster("row-galapagos", -90.35, -0.64, 8, 0.14),
    },
  ];
  const selectedZoneItem = isolatedProvinceItems.find((item) => item.id === activeZoneId) ?? null;

  useEffect(() => {
    const timer = setInterval(
      () => setStatIndex((current) => (current + 1) % HERO_RIGHT_SLIDES.length),
      3200
    );
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (timelinePaused || expandedHito) return;
    const timer = setInterval(() => {
      setFocusIndex((prev) => (prev + 1) % timelineMilestones.length);
    }, 4200);
    return () => clearInterval(timer);
  }, [timelinePaused, expandedHito]);

  const [closingHito, setClosingHito] = useState(false);
  const hitoImgWrapRef = useRef<HTMLDivElement>(null);
  const hitoBgRef = useRef<HTMLDivElement>(null);
  const hitoContentRef = useRef<HTMLDivElement>(null);
  const hitoCloseRef = useRef<HTMLButtonElement>(null);

  // Keyframes que llevan la foto ampliada a la posición y recorte de su miniatura en la línea de tiempo.
  const hitoFlipFrame = (id: string): Keyframe | null => {
    const wrap = hitoImgWrapRef.current;
    const thumb = document.querySelector<HTMLElement>(`[data-hito-thumb="${id}"]`);
    if (!wrap || !thumb) return null;
    const to = wrap.getBoundingClientRect();
    const from = thumb.getBoundingClientRect();
    if (!to.width || !from.width) return null;
    const scale = from.width / to.width;
    const inset = Math.max(0, (to.height - from.height / scale) / 2);
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    return {
      transform: `translate(${dx}px, ${dy}px) scale(${scale})`,
      clipPath: `inset(${inset}px 0px ${inset}px 0px)`,
    };
  };

  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelHitoAnimations = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    [hitoImgWrapRef, hitoBgRef, hitoContentRef, hitoCloseRef].forEach((ref) =>
      ref.current?.getAnimations().forEach((animation) => animation.cancel()),
    );
  };

  useLayoutEffect(() => {
    if (!expandedHito || closingHito) return;
    cancelHitoAnimations();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = hitoFlipFrame(expandedHito);
    const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
    if (from) {
      hitoImgWrapRef.current?.animate(
        [from, { transform: "translate(0px, 0px) scale(1)", clipPath: "inset(0px 0px 0px 0px)" }],
        { duration: 360, easing: ease, fill: "backwards" },
      );
    }
    hitoBgRef.current?.animate(
      [{ opacity: 0, transform: "scale(0.97)" }, { opacity: 1, transform: "scale(1)" }],
      { duration: 300, delay: 30, easing: ease, fill: "backwards" },
    );
    hitoContentRef.current?.animate(
      [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 280, delay: 90, easing: ease, fill: "backwards" },
    );
    hitoCloseRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 200,
      delay: 120,
      fill: "backwards",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expandedHito]);

  const closeHito = () => {
    if (!expandedHito || closingHito) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setExpandedHito(null);
      return;
    }
    const wrapEl = hitoImgWrapRef.current;
    const currentTransform = wrapEl ? getComputedStyle(wrapEl).transform : "none";
    const currentClip = wrapEl ? getComputedStyle(wrapEl).clipPath : "none";
    const startTransform = currentTransform && currentTransform !== "none" ? currentTransform : "translate(0px, 0px) scale(1)";
    const startClip = currentClip && currentClip !== "none" ? currentClip : "inset(0px 0px 0px 0px)";

    cancelHitoAnimations();
    setClosingHito(true);
    const ease = "cubic-bezier(0.4, 0, 0.2, 1)";
    hitoContentRef.current?.animate(
      [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(8px)" }],
      { duration: 150, easing: "ease-in", fill: "forwards" },
    );
    hitoCloseRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
    hitoBgRef.current?.animate(
      [{ opacity: 1, transform: "scale(1)" }, { opacity: 0, transform: "scale(0.98)" }],
      { duration: 240, easing: ease, fill: "forwards" },
    );
    const to = hitoFlipFrame(expandedHito);
    if (to && wrapEl) {
      wrapEl.animate(
        [{ transform: startTransform, clipPath: startClip }, to],
        { duration: 280, easing: ease, fill: "forwards" },
      );
    } else if (wrapEl) {
      wrapEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 220, fill: "forwards" });
    }
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      setExpandedHito(null);
      setClosingHito(false);
    }, 280);
  };

  useEffect(() => {
    if (!expandedHito) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeHito();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const openHito = (id: string) => {
    cancelHitoAnimations();
    setClosingHito(false);
    setLastExpandedHito(id);
    setExpandedHito(id);
  };
  const expandedHitoItem = allTimelineMilestones.find((m) => m.id === (expandedHito ?? lastExpandedHito)) ?? null;

  useEffect(() => {
    return () => {
      if (yearCurtainTimerRef.current) clearTimeout(yearCurtainTimerRef.current);
    };
  }, []);

  const switchTimelineYear = (year: number | "todos") => {
    if (year === timelineYear) return;
    if (yearCurtainTimerRef.current) clearTimeout(yearCurtainTimerRef.current);
    setExpandedHito(null);
    setYearCurtain(true);
    yearCurtainTimerRef.current = setTimeout(() => {
      setTimelineYear(year);
      setFreeScrollPx(null);
      setFocusIndex(0);
      yearCurtainTimerRef.current = setTimeout(() => setYearCurtain(false), 40);
    }, 380);
  };

  useEffect(() => {
    return () => {
      if (modalidadCurtainTimerRef.current) clearTimeout(modalidadCurtainTimerRef.current);
    };
  }, []);

  const switchModalidad = (id: ModalidadId) => {
    if (id === activeModalidad) return;
    if (modalidadCurtainTimerRef.current) clearTimeout(modalidadCurtainTimerRef.current);
    setModalidadCurtain(true);
    modalidadCurtainTimerRef.current = setTimeout(() => {
      setActiveModalidad(id);
      setTitleAnimKey((k) => k + 1);
      modalidadCurtainTimerRef.current = setTimeout(() => setModalidadCurtain(false), 40);
    }, 420);
  };

  const openPlace = (zoneId: string) => {
    setActiveZoneId(zoneId);
    document.getElementById("transparencia")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const focusEvent = timelineMilestones[focusIndex];
  const windowStart = Math.min(
    Math.max(0, timelineMilestones.length - TIMELINE_VISIBLE),
    Math.max(0, focusIndex - 1),
  );
  const timelineLocal = Math.min(2, Math.max(0, focusIndex - windowStart));
  /** Fallback estable SSR/hidratación (sin medir DOM). */
  const timelineProgressFallback = ((timelineLocal + 0.5) / TIMELINE_VISIBLE) * 100;
  const [timelineProgressPct, setTimelineProgressPct] = useState(timelineProgressFallback);

  useLayoutEffect(() => {
    const measure = () => {
      const box = timelineBoxRef.current;
      if (!box) {
        setTimelineProgressPct(timelineProgressFallback);
        return;
      }
      const boxW = box.offsetWidth || 1;
      const boxLeft = box.getBoundingClientRect().left;
      const vw = window.innerWidth || boxW;
      const stepPx = boxW / TIMELINE_VISIBLE;
      let liveLocal = timelineLocal;
      let currentPx = windowStart * stepPx;
      if (freeScrollPx !== null) {
        const maxScrollPx = Math.max(1, (timelineMilestones.length - TIMELINE_VISIBLE) * stepPx);
        currentPx = Math.min(maxScrollPx, Math.max(0, freeScrollPx - dragDeltaX));
        liveLocal = (currentPx / maxScrollPx) * (TIMELINE_VISIBLE - 1);
      } else if (isDraggingTimeline) {
        liveLocal = Math.min(2, Math.max(0, timelineLocal - dragDeltaX / stepPx));
      }
      const toDot = boxLeft + ((liveLocal + 0.5) / TIMELINE_VISIBLE) * boxW;
      setTimelineProgressPct(Math.min(100, Math.max(0, (toDot / vw) * 100)));

      if (freeScrollPx !== null) {
        let lastReached = -1;
        for (let i = 0; i < timelineMilestones.length; i++) {
          const dotX = boxLeft + (i + 0.5) * stepPx - currentPx;
          if (dotX <= toDot + 8) {
            lastReached = i;
          }
        }
        setFocusIndex((prev) => (prev === lastReached ? prev : lastReached));
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [timelineLocal, timelineProgressFallback, isDraggingTimeline, dragDeltaX, freeScrollPx, timelineMilestones.length]);

  const jumpToHito = (index: number) => {
    setFreeScrollPx(null);
    setFocusIndex(index);
  };

  return (
    <main className="relative min-h-screen bg-[#F7F2E6] text-[#10120f] selection:bg-[#B7D84B] selection:text-black">
      <SiteHeader />

      <section id="respaldo" className="relative min-h-screen flex items-end overflow-hidden bg-[#142b1f] text-white">
        <video
          key="planta-creciendo-mp4"
          autoPlay
          loop
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 h-full w-full object-cover"
        >
          <source src="/videos/planta%20creciendo.mp4" type="video/mp4" />
        </video>
        <div className="absolute inset-0 bg-gradient-to-r from-[#142b1f]/45 via-[#142b1f]/15 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#142b1f]/45 via-transparent to-transparent" />
        <div className="relative z-10 min-h-screen w-full pt-36">
          <div className="absolute bottom-24 left-8 max-w-3xl sm:left-10 drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
            <div className="overflow-hidden">
              <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#E6D3B8] animate-line-reveal">
                <span className="w-2 h-2 bg-[#6B3E1F]" />
                Reforestación y compensación de carbono
              </div>
            </div>
            <h1 className="mt-5 max-w-4xl text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.08] text-white">
              <span className="block overflow-hidden pb-2">
                <span className="animate-line-reveal">Lo que no se puede reducir,</span>
              </span>
              <span className="block overflow-hidden pb-3">
                <span className="animate-line-reveal-delay-1 text-[#B7D84B]">se puede compensar.</span>
              </span>
            </h1>
          </div>
          <div className="absolute bottom-6 right-3 w-[min(100%,20rem)] text-right sm:right-4 sm:w-80 drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)]">
            {(() => {
              const slide = HERO_RIGHT_SLIDES[statIndex % HERO_RIGHT_SLIDES.length];
              return (
                <div key={statIndex} className="animate-fade-only">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#B7D84B]">
                    {slide.kicker}
                  </span>
                  <p className="text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
                    {slide.title}
                  </p>
                  <p className="mt-1 text-sm text-white/80">{slide.text}</p>
                </div>
              );
            })()}
          </div>
        </div>
      </section>

      <section
        id="zonas-siembra"
        className="relative z-0 pt-0 pb-5 sm:pb-8"
      >
        <div className="overflow-visible bg-[#F7F2E6] px-4 pt-12 pb-4 sm:px-8 sm:pt-16 lg:px-12">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-4 sm:mb-12">
            <h2 className="text-3xl font-extrabold leading-tight text-[#142b1f] sm:text-4xl lg:text-5xl">
              Zonas de <span className="text-[#75B346]">siembra</span>
            </h2>
            {selectedZoneItem && (
              <button
                type="button"
                onClick={() => setActiveZoneId(null)}
                className="cursor-pointer border border-[#6B3E1F]/35 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-[#6B3E1F] transition-colors hover:bg-[#6B3E1F] hover:text-white"
              >
                Ver las 3 zonas
              </button>
            )}
          </div>

          {!selectedZoneItem ? (
            <ProvincesCycleShowcase
              items={isolatedProvinceItems}
              onSelect={(id) => setActiveZoneId(id)}
            />
          ) : selectedZoneItem.id === "loja-fincas" ? (
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3 animate-fade-only">
              <button
                type="button"
                onClick={() => setActiveZoneId(null)}
                className="flex flex-col items-center cursor-pointer"
              >
                <ProvinceDetailRelief item={selectedZoneItem} />
                <span className="mt-2 text-xl font-extrabold text-[#142b1f]">{selectedZoneItem.title}</span>
              </button>
              <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-6 py-2">
                <EcuadorMiniLocatorMap activeProvince={selectedZoneItem.province} />
                <div className="space-y-3 text-left">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#75B346]">{selectedZoneItem.treesLabel}</p>
                  <h3 className="text-2xl font-extrabold text-[#6B3E1F]">{selectedZoneItem.title} · {selectedZoneItem.speciesLabel}</h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[#6B3E1F]/85">{selectedZoneItem.detail}</p>
                </div>
              </div>
            </div>
          ) : selectedZoneItem.id === "pichincha-zonas" ? (
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3 animate-fade-only">
              <div className="flex flex-col items-center md:items-start gap-4 py-2">
                <EcuadorMiniLocatorMap activeProvince={selectedZoneItem.province} />
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-[#75B346]">{selectedZoneItem.treesLabel}</p>
                  <p className="mt-1 text-lg font-extrabold text-[#6B3E1F]">{selectedZoneItem.speciesLabel}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveZoneId(null)}
                className="flex flex-col items-center cursor-pointer"
              >
                <ProvinceDetailRelief item={selectedZoneItem} />
                <span className="mt-2 text-xl font-extrabold text-[#142b1f]">{selectedZoneItem.title}</span>
              </button>
              <div className="py-2 space-y-3">
                <p className="text-xs font-bold uppercase tracking-widest text-[#75B346]">Cobertura territorial</p>
                <h3 className="text-2xl font-extrabold text-[#6B3E1F]">{selectedZoneItem.title}</h3>
                <p className="text-sm sm:text-base leading-relaxed text-[#6B3E1F]/85">{selectedZoneItem.detail}</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-3 animate-fade-only">
              <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-6 py-2 order-2 md:order-1">
                <EcuadorMiniLocatorMap activeProvince={selectedZoneItem.province} />
                <div className="space-y-3 text-left">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#75B346]">{selectedZoneItem.treesLabel}</p>
                  <h3 className="text-2xl font-extrabold text-[#6B3E1F]">{selectedZoneItem.title} · {selectedZoneItem.speciesLabel}</h3>
                  <p className="text-sm sm:text-base leading-relaxed text-[#6B3E1F]/85">{selectedZoneItem.detail}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveZoneId(null)}
                className="flex flex-col items-center cursor-pointer order-1 md:order-2"
              >
                <ProvinceDetailRelief item={selectedZoneItem} />
                <span className="mt-2 text-xl font-extrabold text-[#142b1f]">{selectedZoneItem.title}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <section id="modalidades" className="relative z-20 pt-2 pb-0 overflow-hidden">
        <div className="relative z-20 px-4 mb-4">
          <div className="min-h-[3.25rem] sm:min-h-[4rem] flex items-end justify-center pb-1">
            <LetterRevealTitle lead="Adopta un árbol" accent="" animateKey="adopta-arbol" size="xl" />
          </div>
          <div className="mt-2 mb-5 flex justify-center">
            <div className="inline-flex flex-wrap justify-center items-center gap-5 sm:gap-8 border-b border-[#142b1f]/15">
              {modalidades.map((item) => {
                const isActive = activeModalidad === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => switchModalidad(item.id)}
                    className={`pb-2.5 text-base sm:text-lg lg:text-xl font-semibold tracking-wide transition-colors border-b-2 -mb-px cursor-pointer ${
                      isActive
                        ? "border-[#142b1f] text-[#142b1f]"
                        : "border-transparent text-[#142b1f]/45 hover:text-[#142b1f]/75"
                    }`}
                  >
                    {item.title}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Contenido con cortina que tapa el cambio */}
        <div className="relative z-10 w-full bg-[#F7F2E6] overflow-hidden">
          <div
            className={`pointer-events-none absolute inset-0 z-40 bg-[#F7F2E6] transition-transform duration-500 ease-out ${
              modalidadCurtain ? "translate-x-0" : "translate-x-full"
            }`}
          />
          {activeModalidad === "b2c" && <AdopcionBlock onMap={openPlace} titleAnimKey={titleAnimKey} />}
          {activeModalidad === "viajeros" && <ViajerosBlock onMap={openPlace} titleAnimKey={titleAnimKey} />}
          {activeModalidad === "b2b" && <EmpresasBlock onMap={openPlace} titleAnimKey={titleAnimKey} />}
        </div>
      </section>

      <section
        id="bitacora"
        className="relative z-0 pb-12 sm:pb-16"
      >
        <div className="overflow-visible bg-[#F7F2E6] px-4 pt-[70px] pb-6 sm:px-8 sm:pt-[78px] lg:px-12">
          <div
            className="relative mt-0"
            onMouseEnter={() => setTimelinePaused(true)}
            onMouseLeave={() => setTimelinePaused(false)}
          >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-4">
              <h3 className="text-3xl font-extrabold leading-tight text-[#142b1f] sm:text-4xl lg:text-5xl">
                Bitácora de <span className="text-[#75B346]">avances</span>
              </h3>
              <div className="flex items-center gap-2">
                {timelineMilestones.map((m, idx) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-label={`Ir al hito ${idx + 1}`}
                    onClick={() => jumpToHito(idx)}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === focusIndex ? "w-6 bg-[#75B346]" : "w-2 bg-[#6B3E1F]/30 hover:bg-[#6B3E1F]/60"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Años centrados sobre la línea de tiempo */}
            <div className="mt-6 flex justify-center">
              <div className="inline-flex flex-wrap items-center justify-center gap-5 border-b border-[#142b1f]/15 sm:gap-8">
                {(["todos", ...timelineYears] as const).map((year) => {
                  const isActive = timelineYear === year;
                  return (
                    <button
                      key={year}
                      type="button"
                      onClick={() => switchTimelineYear(year)}
                      className={`-mb-px cursor-pointer border-b-2 pb-2 text-sm font-semibold tracking-wide transition-colors sm:text-base ${
                        isActive
                          ? "border-[#142b1f] text-[#142b1f]"
                          : "border-transparent text-[#142b1f]/45 hover:text-[#142b1f]/75"
                      }`}
                    >
                      {year === "todos" ? "Todos" : year}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              className={`relative mt-4 select-none cursor-grab active:cursor-grabbing touch-pan-y transition-[filter,opacity,transform] duration-500 ease-out ${
                expandedHito && !closingHito ? "pointer-events-none scale-[0.98] opacity-40 blur-[3px]" : ""
              } ${yearCurtain ? "opacity-0 translate-y-2" : ""}`}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest("button, a, input, select, textarea")) return;
                const boxWidth = timelineBoxRef.current?.clientWidth || 900;
                const cardWidth = boxWidth / TIMELINE_VISIBLE;
                const currentPx = freeScrollPx !== null ? freeScrollPx : windowStart * cardWidth;
                dragStartScrollPxRef.current = currentPx;
                dragStartXRef.current = e.clientX;
                dragMovedRef.current = false;
                setFreeScrollPx(currentPx);
                setIsDraggingTimeline(true);
                setTimelinePaused(true);
                e.currentTarget.setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                if (dragStartXRef.current === null) return;
                const rawDelta = e.clientX - dragStartXRef.current;
                if (Math.abs(rawDelta) > 6) dragMovedRef.current = true;
                const boxWidth = timelineBoxRef.current?.clientWidth || 900;
                const cardWidth = boxWidth / TIMELINE_VISIBLE;
                const maxScrollPx = Math.max(0, timelineMilestones.length - TIMELINE_VISIBLE) * cardWidth;
                const basePx = dragStartScrollPxRef.current;
                const maxLeftDelta = basePx;
                const maxRightDelta = maxScrollPx - basePx;
                let clampedDelta = rawDelta;
                if (rawDelta > maxLeftDelta) {
                  clampedDelta = maxLeftDelta + (rawDelta - maxLeftDelta) * 0.22;
                } else if (rawDelta < -maxRightDelta) {
                  clampedDelta = -maxRightDelta + (rawDelta + maxRightDelta) * 0.22;
                }
                setDragDeltaX(clampedDelta);
              }}
              onPointerUp={(e) => {
                if (dragStartXRef.current === null) return;
                const rawDelta = e.clientX - dragStartXRef.current;
                const boxWidth = timelineBoxRef.current?.clientWidth || 900;
                const cardWidth = boxWidth / TIMELINE_VISIBLE;
                const maxScrollPx = Math.max(0, timelineMilestones.length - TIMELINE_VISIBLE) * cardWidth;
                const targetPx = Math.min(maxScrollPx, Math.max(0, dragStartScrollPxRef.current - rawDelta));

                setFreeScrollPx(targetPx);
                dragStartXRef.current = null;
                setIsDraggingTimeline(false);
                setDragDeltaX(0);
                if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                  e.currentTarget.releasePointerCapture(e.pointerId);
                }
                setTimeout(() => {
                  dragMovedRef.current = false;
                }, 0);
              }}
              onPointerCancel={() => {
                dragStartXRef.current = null;
                dragMovedRef.current = false;
                setIsDraggingTimeline(false);
                setDragDeltaX(0);
              }}
            >
              {/* Línea a todo el ancho de pantalla; los hitos no se mueven */}
              <div className="pointer-events-none absolute top-1/2 left-[calc(50%-50vw)] z-0 h-px w-screen -translate-y-1/2 bg-[#6B3E1F]/25">
                <div
                  className={`h-[3px] -translate-y-[1px] bg-[#75B346] ${
                    isDraggingTimeline || freeScrollPx !== null
                      ? "transition-[width] duration-150 ease-out"
                      : "transition-all duration-500 ease-out"
                  }`}
                  style={{ width: `${timelineProgressPct}%` }}
                />
              </div>

              <div ref={timelineBoxRef} className="relative z-[1] overflow-hidden">
              <div
                className={`relative flex will-change-transform ${
                  isDraggingTimeline ? "transition-none" : "transition-transform duration-300 ease-out"
                }`}
                style={{
                  width: `${(timelineMilestones.length / TIMELINE_VISIBLE) * 100}%`,
                  transform:
                    freeScrollPx !== null
                      ? `translate3d(${-freeScrollPx + dragDeltaX}px, 0, 0)`
                      : `translateX(calc(-${(windowStart / timelineMilestones.length) * 100}% + ${dragDeltaX}px))`,
                }}
              >
                {timelineMilestones.map((item, index) => {
                  const hovered = hoveredHito === item.id;
                  const active = index === focusIndex;
                  const showDetail = active || hovered;
                  const titleTop = index % 2 === 0;

                  const titleBlock = (
                    <div className="mx-auto max-w-[240px] text-center">
                      <p className={`whitespace-pre-line text-base font-extrabold leading-tight transition-colors duration-300 ${showDetail ? "text-[#142b1f]" : "text-[#0c0e0b]"}`}>
                        {item.title}
                      </p>
                    </div>
                  );

                  const mediaBlock = (
                    <div className="mx-auto w-full max-w-[280px]">
                      <button
                        type="button"
                        aria-label={`Ampliar: ${item.title.replace(/\n/g, " ")}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          if (!dragMovedRef.current) openHito(item.id);
                        }}
                        className={`block w-full cursor-pointer overflow-hidden rounded-md transition-[transform,opacity,box-shadow] duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${showDetail ? "scale-[1.05] shadow-lg" : "scale-95 opacity-85"}`}
                      >
                        <img
                          data-hito-thumb={item.id}
                          src={getImageSrc(item.img)}
                          alt={item.title.replace(/\n/g, " ")}
                          draggable={false}
                          className="aspect-[16/9] w-full object-cover"
                        />
                      </button>
                      <div
                        className={`overflow-hidden text-center transition-[max-height,opacity,margin] duration-[550ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          showDetail
                            ? "mt-3 max-h-28 opacity-100"
                            : "mt-0 max-h-0 opacity-0 pointer-events-none"
                        }`}
                      >
                        <p className="text-xs leading-snug text-[#0c0e0b]">{item.summary}</p>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            openHito(item.id);
                          }}
                          className="group/vm mt-2 inline-flex cursor-pointer items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-[#2E6B3F]"
                        >
                          <span className="relative">
                            Ver más
                            <span className="absolute -bottom-0.5 left-0 h-px w-0 bg-[#2E6B3F] transition-all duration-300 group-hover/vm:w-full" />
                          </span>
                          <ArrowUpRight className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );

                  return (
                    <article
                      key={item.id}
                      className="flex flex-col items-center px-3 cursor-pointer"
                      style={{ width: `${100 / timelineMilestones.length}%` }}
                      onMouseEnter={() => {
                        if (!isDraggingTimeline) setHoveredHito(item.id);
                      }}
                      onClick={() => {
                        if (!dragMovedRef.current) jumpToHito(index);
                      }}
                      onMouseLeave={() =>
                        setHoveredHito((prev) => (prev === item.id ? null : prev))
                      }
                    >
                      {/* MITAD SUPERIOR (por encima de la línea centrada) */}
                      <div className="flex h-72 w-full flex-col items-center justify-end pb-4">
                        {titleTop ? titleBlock : mediaBlock}
                      </div>

                      {/* PUNTO SOBRE LA LÍNEA CENTRADA */}
                      <div className="relative z-10 flex h-6 items-center justify-center">
                        <button
                          type="button"
                          aria-label={`Abrir hito: ${item.title.replace(/\n/g, " ")}`}
                          onClick={(event) => {
                            event.stopPropagation();
                            if (!dragMovedRef.current) {
                              jumpToHito(index);
                              openHito(item.id);
                            }
                          }}
                          className={`cursor-pointer rounded-full transition-all duration-500 ${
                            active ? "h-5 w-5 ring-4 ring-[#75B346]/25" : "h-3.5 w-3.5 hover:scale-125"
                          } ${index <= focusIndex ? "bg-[#75B346]" : "bg-[#6B3E1F]"}`}
                        />
                      </div>

                      {/* MITAD INFERIOR (por debajo de la línea centrada) */}
                      <div className="flex h-72 w-full flex-col items-center justify-start pt-4">
                        {titleTop ? mediaBlock : titleBlock}
                      </div>
                    </article>
                  );
                })}
              </div>
              </div>
            </div>

            {/* Ampliación del hito: clic fuera, X o Escape cierran */}
            <div
              className={`absolute inset-x-0 bottom-0 top-14 z-30 flex items-center justify-center ${
                expandedHito ? "opacity-100" : "pointer-events-none opacity-0"
              }`}
              onClick={closeHito}
              aria-hidden={!expandedHito}
            >
              {expandedHitoItem && (
                <div
                  role="dialog"
                  aria-label={expandedHitoItem.title.replace(/\n/g, " ")}
                  onClick={(event) => event.stopPropagation()}
                  className="relative grid w-full max-w-5xl grid-cols-1 items-center gap-6 p-5 sm:p-7 md:grid-cols-[1.15fr_1fr] md:gap-10"
                >
                  <div
                    ref={hitoBgRef}
                    aria-hidden
                    className="absolute inset-0 rounded-md bg-[#F7F2E6] shadow-[0_24px_60px_rgba(20,43,31,0.18)]"
                  />
                  <div ref={hitoImgWrapRef} className="relative overflow-hidden rounded-md will-change-transform">
                    <img
                      src={getImageSrc(expandedHitoItem.img)}
                      alt={expandedHitoItem.title.replace(/\n/g, " ")}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <button
                    ref={hitoCloseRef}
                    type="button"
                    onClick={closeHito}
                    aria-label="Cerrar"
                    className="absolute right-3 top-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center text-[#142b1f]/60 transition-colors hover:text-[#142b1f]"
                  >
                    <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                  <div ref={hitoContentRef} className="relative pr-6">
                    <span className="block text-[11px] font-bold uppercase tracking-widest text-[#75B346]">
                      {expandedHitoItem.year} · {expandedHitoItem.metric}
                    </span>
                    <h4 className="mt-2 whitespace-pre-line text-2xl font-extrabold leading-tight text-[#142b1f] sm:text-3xl">
                      {expandedHitoItem.title}
                    </h4>
                    <div className="mt-4 space-y-3">
                      {expandedHitoItem.details.map((paragraph) => (
                        <p key={paragraph} className="text-sm leading-relaxed text-[#3b473f] sm:text-[15px]">
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
