"use client";

import { useState, useEffect, useRef, memo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import heroImage from "@/assets/fap-hero.jpg";
import communityImage from "@/assets/fap-community.jpg";
import seedlingImage from "@/assets/fap-seedling-new.png";
import seedlingPhotoImage from "@/assets/fap-seedling.jpg";
import storyImage from "@/assets/fap-story.jpg";
import nosotrosImg1 from "@/assets/fap-nosotros-1.webp";
import nosotrosImg2 from "@/assets/fap-nosotros-2.webp";
import nosotrosImg3 from "@/assets/fap-nosotros-3.webp";
import nosotrosImg4 from "@/assets/fap-nosotros-4.webp";
import nosotrosImg5 from "@/assets/fap-nosotros-5.webp";
import mapaEmpresasImg from "@/assets/fap-mapa-empresas.webp";
import mapaExperienciasImg from "@/assets/fap-mapa-experiencias.webp";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const EcuadorMap = dynamic(() => import("@/components/EcuadorMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full aspect-[1.12/1] max-w-[720px] flex items-center justify-center text-sm font-bold text-neutral-400 animate-pulse">
      Cargando relieve topográfico...
    </div>
  )
});

function getImageSrc(img: string | { src: string }): string {
  return typeof img === "string" ? img : img.src;
}

function AnimatedCounter({
  end,
  prefix = "",
  suffix = "",
  useDots = false,
  duration = 1600,
}: {
  end: number;
  prefix?: string;
  suffix?: string;
  useDots?: boolean;
  duration?: number;
}) {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;
    let startTime: number | null = null;
    let rafId: number;

    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setCount(end);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [hasStarted, end, duration]);

  const formatted = useDots
    ? count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".")
    : count.toString();

  return (
    <span ref={ref}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

// Iconos directos en verde (SIN círculo de fondo)
function IconUser() {
  return (
    <svg className="w-6 h-6 text-[#75B346] shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z" />
    </svg>
  );
}

function IconHeart() {
  return (
    <svg className="w-6 h-6 text-[#75B346] shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
    </svg>
  );
}

function IconChart() {
  return (
    <svg className="w-6 h-6 text-[#75B346] shrink-0" viewBox="0 0 24 24" fill="currentColor">
      <path d="M5 19h2V12H5v7zm4 0h2V9H9v10zm4 0h2V5h-2v14zm4 0h2v-8h-2v8z" />
    </svg>
  );
}

/** Cinta que avanza sola y se puede arrastrar; los hijos deben venir duplicados (dos copias iguales). */
function DraggableMarquee({ durationSeconds, children }: { durationSeconds: number; children: React.ReactNode }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const dragRef = useRef<{ startX: number; startOffset: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const track = trackRef.current;
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      if (track) {
        const half = track.scrollWidth / 2;
        if (half > 0) {
          if (!dragRef.current) offsetRef.current -= (half / durationSeconds) * dt;
          offsetRef.current = ((offsetRef.current % half) - half) % half;
          track.style.transform = `translate3d(${offsetRef.current}px, 0, 0)`;
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [durationSeconds]);

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div
      ref={trackRef}
      className={`flex w-max touch-pan-y select-none items-center will-change-transform ${dragging ? "cursor-grabbing" : "cursor-grab"}`}
      onPointerDown={(event) => {
        dragRef.current = { startX: event.clientX, startOffset: offsetRef.current };
        setDragging(true);
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!dragRef.current) return;
        offsetRef.current = dragRef.current.startOffset + (event.clientX - dragRef.current.startX);
      }}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
    >
      {children}
    </div>
  );
}

function ChevronRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
}

function ArrowUpRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17L17 7M7 7h10v10" />
    </svg>
  );
}

function ArrowRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

function CrossfadeImage({
  src,
  alt,
  className = "",
  animationClass = "animate-crossfade",
  delayMs = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  animationClass?: string;
  delayMs?: number;
}) {
  const [layers, setLayers] = useState<{ src: string; alt: string; id: number }[]>([
    { src, alt, id: 0 },
  ]);

  useEffect(() => {
    setLayers((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.src === src) return prev;
      return [...prev.slice(-1), { src, alt, id: Date.now() + Math.random() }];
    });
  }, [src, alt]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      {layers.map((layer, idx) => (
        <img
          key={layer.id}
          src={layer.src}
          alt={layer.alt}
          style={idx > 0 && delayMs > 0 ? { animationDelay: `${delayMs}ms` } : undefined}
          className={`absolute inset-0 w-full h-full object-cover ${
            idx > 0 ? animationClass : ""
          } ${className}`}
        />
      ))}
    </div>
  );
}

// Estructura de Proyectos y Categorías para el Mapa
type ThemeCategory = "conservacion" | "desarrollo" | "cultura";

interface ProjectItem {
  id: string;
  name: string;
  category: "proyectos" | "experiencias" | "empresas";
  themeCategory?: ThemeCategory;
  place: string;
  tag: string;
  description: string;
  ctaText: string;
  ctaLink: string;
  bgPhoto: any;
  // Coordenadas geográficas reales [longitud, latitud] para MapLibre
  lng: number;
  lat: number;
  extraPins?: { lng: number; lat: number }[];
  // Coordenadas relativas (%) sobre el mapa topográfico
  pin: { x: number; y: number; label: string };
}

const themeCategoryLabels: Record<ThemeCategory, string> = {
  conservacion: "Conservación, Ecosistemas y Turismo Sostenible",
  desarrollo: "Desarrollo Social y Economía Popular",
  cultura: "Identidad, Cultura y Comunidad",
};

const projectsList: ProjectItem[] = [
  {
    id: "galapagos",
    name: "Voluntariado en Galápagos",
    category: "experiencias",
    place: "Islas Galápagos",
    tag: "Conservación Insular",
    description: "Inmersión en limpieza de playas, monitoreo de especies nativas y educación ambiental con comunidades locales.",
    ctaText: "Postular al Voluntariado",
    ctaLink: "/voluntariado",
    bgPhoto: mapaExperienciasImg,
    lng: -90.31,
    lat: -0.74,
    pin: { x: 14, y: 38, label: "Galápagos" }
  },
  {
    id: "aradas",
    name: "Voluntariado en San Antonio de las Aradas",
    category: "experiencias",
    place: "San Antonio de las Aradas (Loja)",
    tag: "Agroecología Comunitaria",
    description: "Convivencia directa en huertos agroforestales, bioconstrucción y proyectos de soberanía hídrica.",
    ctaText: "Unirme a la Brigada",
    ctaLink: "/voluntariado",
    bgPhoto: mapaExperienciasImg,
    lng: -79.45,
    lat: -4.5,
    pin: { x: 45, y: 84, label: "San Antonio de las Aradas" }
  },
  {
    id: "loma-delgada",
    name: "Proyecto Loma Delgada",
    category: "proyectos",
    themeCategory: "conservacion",
    place: "Loma Delgada / Amazonía",
    tag: "Reseña y enlace al sitio externo de donaciones",
    description: "Iniciativa de conservación territorial en Loma Delgada. Consulta la reseña del proyecto y su portal externo de donaciones y detalles.",
    ctaText: "Ir a Donaciones y Detalles",
    ctaLink: "#contacto",
    bgPhoto: "/imagenes/Paisajes%20FAP/20230824_142358.webp",
    lng: -77.15,
    lat: -1.72,
    pin: { x: 69, y: 50, label: "Loma Delgada" }
  },
  {
    id: "napo",
    name: "Adopta un Árbol + Proyecto Carbon Offset",
    category: "proyectos",
    themeCategory: "conservacion",
    place: "Loja · Pichincha · Galápagos",
    tag: "Reforestación y compensación de huella",
    description: "Reforestación de especies nativas y compensación de huella de carbono junto a familias y comunidades locales.",
    ctaText: "Conocer e Impulsar",
    ctaLink: "/proyectos/raices-productivas",
    bgPhoto: "/imagenes/Acciones%20FAP/_DSC0943.webp",
    lng: -79.2,
    lat: -3.95,
    extraPins: [
      { lng: -78.7, lat: -0.1 },
      { lng: -90.4, lat: -0.64 },
    ],
    pin: { x: 67, y: 35, label: "Adopta un Árbol" }
  },
  {
    id: "abejas-purunuma",
    name: "ABEJAS PURUNUMA (Adopta un apicultor)",
    category: "proyectos",
    themeCategory: "conservacion",
    place: "Purunuma / Gonzanamá (Loja)",
    tag: "Apicultura sostenible y polinizadores",
    description: "Programa de apicultura sostenible que protege ecosistemas andino-amazónicos y fortalece el ingreso de apicultores locales.",
    ctaText: "Adoptar un apicultor",
    ctaLink: "#contacto",
    bgPhoto: "/imagenes/Paisajes%20FAP/20230825_153557.webp",
    lng: -79.95,
    lat: -4.08,
    pin: { x: 46, y: 80, label: "Purunuma" }
  },
  {
    id: "chaka-sucua",
    name: "Apadrina un Niño + Proyecto Chaka Sucúa",
    category: "proyectos",
    themeCategory: "desarrollo",
    place: "Sucúa / Morona Santiago",
    tag: "Apoyo a sectores vulnerables y cadenas productivas",
    description: "Acompañamiento integral a la niñez y fortalecimiento de cadenas productivas para el desarrollo social y economía popular.",
    ctaText: "Apadrinar y Apoyar",
    ctaLink: "#contacto",
    bgPhoto: "/imagenes/Acciones%20FAP/20230825_101038.webp",
    lng: -78.12,
    lat: -2.42,
    pin: { x: 62, y: 69, label: "Sucúa" }
  },
  {
    id: "poesia-gaonesa",
    name: "Proyectos Culturales (POESÍA GAONESA)",
    category: "proyectos",
    themeCategory: "cultura",
    place: "Loja / Sur del Ecuador",
    tag: "Libros que recaudan fondos",
    description: "Publicaciones literarias y proyectos culturales cuyos fondos recaudados impulsan iniciativas comunitarias y educativas.",
    ctaText: "Conocer publicaciones",
    ctaLink: "#contacto",
    bgPhoto: "/imagenes/Paisajes%20FAP/20230825_153557.webp",
    lng: -79.35,
    lat: -3.62,
    pin: { x: 49, y: 76, label: "Poesía Gaonesa" }
  },
  {
    id: "quito",
    name: "Consultoría en Sostenibilidad",
    category: "empresas",
    place: "Pichincha / Quito",
    tag: "Soluciones ESG",
    description: "Acompañamiento a empresas en medición de huella de carbono, certificaciones y valor compartido.",
    ctaText: "Solicitar Asesoría",
    ctaLink: "#contacto",
    bgPhoto: mapaEmpresasImg,
    lng: -78.4678,
    lat: -0.1807,
    pin: { x: 53, y: 24, label: "Quito" }
  },
  {
    id: "costa",
    name: "Alianzas de Comercio Justo",
    category: "empresas",
    place: "Costa Ecuatoriana (Guayas)",
    tag: "Cadenas de Valor",
    description: "Conexión transparente entre asociaciones agroecológicas costeras y empresas compradoras responsables.",
    ctaText: "Ver Opciones de Alianza",
    ctaLink: "#contacto",
    bgPhoto: mapaEmpresasImg,
    lng: -79.8891,
    lat: -2.1894,
    pin: { x: 38, y: 55, label: "Costa" }
  }
];

const categoryLabels = {
  proyectos: "Conoce y Apoya nuestros Proyectos",
  experiencias: "Vive la Experiencia",
  empresas: "Soluciones para Empresas"
};

const aboutItemsList = [
  {
    id: 0,
    title: "Misión",
    icon: <IconUser />,
    text: "Integrar armónicamente recursos humanos, ambientales y económicos en proyectos sostenibles junto a las comunidades."
  },
  {
    id: 1,
    title: "Visión",
    icon: <IconHeart />,
    text: "Territorios con bosques nativos restaurados, comunidades organizadas y economías locales justas en la Amazonía, Andes y Galápagos."
  },
  {
    id: 2,
    title: "Modelo de Acción",
    icon: <IconChart />,
    text: "Implementamos proyectos avalados directamente por las comunidades, fortaleciendo sus cadenas productivas locales."
  }
];

const mainSponsorLogo = {
  alt: "Responsible Travel",
  src: "/imagenes/logos/Logo-RT.webp",
};

const sponsorLabelClass =
  "whitespace-nowrap text-sm font-bold uppercase tracking-wider text-white/70 sm:text-[15px]";

const allianceLogos = [
  {
    alt: "CAF International",
    src: "/imagenes/logos/CAF%20international-clear-bw-light.png",
    box: "h-[152px] w-[152px] sm:h-[168px] sm:w-[168px]",
    img: "h-[86%] w-[86%]",
  },
  {
    alt: "Maecenata Stiftung",
    src: "/imagenes/logos/MAECENATA-clear-bw-light.png",
    box: "h-[152px] w-[152px] sm:h-[168px] sm:w-[168px]",
    img: "h-[88%] w-[88%]",
  },
  {
    alt: "Premios Verdes",
    src: "/imagenes/logos/PV1-clear.png",
    box: "h-[152px] w-[220px] sm:h-[168px] sm:w-[240px]",
    img: "h-full w-full scale-[1.15]",
  },
  {
    alt: "Zoological Association of America",
    src: "/imagenes/logos/ZAA%20logo%20with%20tagline%20white-clear-bw.png",
    box: "h-[152px] w-[170px] sm:h-[168px] sm:w-[188px]",
    img: "h-[80%] w-[80%]",
  },
];

const accionesFapPool = [
  "IMG_1083.webp",
  "0e312d84-762d-4031-a0b0-bdbe32523d1b.webp",
  "762fff4f-dbcf-48ef-9aa8-c7e9c50d999b.webp",
  "20231028_084735.webp",
  "IMG_20251215_114154.webp",
  "IMG_3377.webp",
  "IMG_1029.webp",
  "IMG_1155.webp",
  "IMG_3378.webp",
  "IMG_1107.webp",
  "20230824_102414.webp",
  "IMG_1158.webp",
  "IMG_1182.webp",
  "IMG_1207.webp",
  "2.webp",
  "20221008_091221.webp",
  "20230824_103140.webp",
  "20230825_092802.webp",
  "20230825_101038.webp",
  "45f9caef-64a7-4c10-ad52-2feb9f68b2e5.webp",
  "6 (1).webp",
  "8.webp",
  "9.webp",
  "Camila Samaniego.webp",
  "Copia de PHOTO-2024-11-20-19-43-37.webp",
  "Copia de PHOTO-2024-12-05-10-54-35.webp",
  "Green Guaba named.webp",
  "IMG-20250301-WA0016.webp",
  "IMG_1184.webp",
  "IMG_1197.webp",
  "IMG_1208.webp",
  "IMG_1229.webp",
  "IMG_3351.webp",
  "IMG_4030.webp",
  "IMG_4037.webp",
  "IMG_4049.webp",
  "IMG_4067.webp",
  "IMG_4102.webp",
  "IMG_4196.webp",
  "IMG_4385.webp",
  "IMG_6313.webp",
  "IMG_6317.webp",
  "IMG_6321.webp",
  "IMG_6511.webp",
  "IMG_8910 (1).webp",
  "IMG_9040 (1).webp",
  "Johana Caicedo.webp",
  "Nelson Gempp 2.webp",
  "Responsible Travel.webp",
  "WhatsApp Image 2021-08-19 at 17.39.28.webp",
  "WhatsApp Image 2022-10-11 at 09.52.32.webp",
  "WhatsApp Image 2023-01-05 at 16.49.24 (5).webp",
  "WhatsApp Image 2023-01-06 at 09.12.34.webp",
  "WhatsApp Image 2023-01-06 at 09.12.37.webp",
  "WhatsApp Image 2023-01-11 at 12.28.57 (7).webp",
  "WhatsApp Image 2023-06-29 at 8.14.16 AM.webp",
  "WhatsApp Image 2025-01-09 at 12.40.51 PM (12).webp",
  "_DSC0943.webp",
  "_DSC0960.webp",
  "_DSC0971.webp",
  "_DSC1566.webp",
  "_DSC3065.webp",
  "_MG_0006.webp",
  "_MG_0022.webp",
  "_MG_0023.webp",
  "_MG_0036.webp",
  "_MG_0037.webp",
  "_MG_0056.webp",
  "_MG_0057.webp",
  "_MG_0083.webp",
  "_MG_0103.webp",
  "_MG_0107.webp",
].map((filename) => `/imagenes/Acciones%20FAP/${encodeURIComponent(filename)}`);

const GalleryCarousel = memo(function GalleryCarousel() {
  const [batchIndex, setBatchIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setBatchIndex((prev) => prev + 1);
    }, 5500);
    return () => clearInterval(timer);
  }, []);

  // Precarga silenciosa del siguiente lote de 7 fotos para transiciones sin parpadeo
  useEffect(() => {
    const nextStart = (batchIndex + 1) * 7;
    for (let slot = 0; slot < 7; slot++) {
      const img = new window.Image();
      img.src = accionesFapPool[(nextStart + slot) % accionesFapPool.length];
    }
  }, [batchIndex]);

  const currentStart = batchIndex * 7;
  const currentImages = Array.from({ length: 7 }, (_, slot) => {
    const idx = (currentStart + slot) % accionesFapPool.length;
    return {
      src: accionesFapPool[idx],
      alt: `Vivencias y territorio — Fundación Amazonía Productiva (${idx + 1})`,
    };
  });

  return (
    <div className="w-full overflow-hidden select-none bg-[#0c0e0b]">
      <div className="w-full grid grid-cols-2 md:grid-cols-6 gap-0.5 bg-[#0c0e0b]">
        <div className="col-span-2 row-span-2 aspect-square rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[0].src} alt={currentImages[0].alt} animationClass="animate-soft-dissolve" delayMs={0} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
        <div className="col-span-1 aspect-square rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[1].src} alt={currentImages[1].alt} animationClass="animate-soft-dissolve" delayMs={90} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
        <div className="col-span-1 aspect-square rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[2].src} alt={currentImages[2].alt} animationClass="animate-soft-dissolve" delayMs={180} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
        <div className="col-span-2 aspect-[2/1] rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[3].src} alt={currentImages[3].alt} animationClass="animate-soft-dissolve" delayMs={270} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
        <div className="col-span-2 aspect-[2/1] rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[4].src} alt={currentImages[4].alt} animationClass="animate-soft-dissolve" delayMs={150} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
        <div className="col-span-1 aspect-square rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[5].src} alt={currentImages[5].alt} animationClass="animate-soft-dissolve" delayMs={240} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
        <div className="col-span-1 aspect-square rounded-none overflow-hidden bg-[#0c0e0b]" style={{ contain: "layout paint" }}>
          <CrossfadeImage src={currentImages[6].src} alt={currentImages[6].alt} animationClass="animate-soft-dissolve" delayMs={330} className="hover:scale-[1.03] transition-transform duration-700" />
        </div>
      </div>
    </div>
  );
});

export default function Page() {
  const [selectedCategory, setSelectedCategory] = useState<"proyectos" | "experiencias" | "empresas">("proyectos");
  const [selectedThemeFilter, setSelectedThemeFilter] = useState<"all" | ThemeCategory>("all");
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const themeDropdownRef = useRef<HTMLDivElement>(null);
  const [activeProjectId, setActiveProjectId] = useState<string>("");
  const [mapSelectedProjectId, setMapSelectedProjectId] = useState<string | null>(null);
  const [provinceCycleIds, setProvinceCycleIds] = useState<string[] | null>(null);
  const [autoCycleMap, setAutoCycleMap] = useState(true);
  const [isProyectosPaused, setIsProyectosPaused] = useState(false);
  const projHoverIntentRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [activeExpandedId, setActiveExpandedId] = useState<number | null>(0);
  const [isNosotrosPaused, setIsNosotrosPaused] = useState(false);
  const hoverIntentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [galleryTick, setGalleryTick] = useState(0);
  const [heroStatIndex, setHeroStatIndex] = useState(0);
  const [activeTeamIndex, setActiveTeamIndex] = useState(0);
  const [isTeamPaused, setIsTeamPaused] = useState(false);
  const [mapaWaveKey, setMapaWaveKey] = useState(0);
  const mapaCurtainTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mapaSectionRef = useRef<HTMLElement>(null);
  const mapaParallaxImgRef = useRef<HTMLDivElement>(null);

  const switchMapaCategory = (cat: "proyectos" | "experiencias" | "empresas") => {
    if (cat === selectedCategory) return;
    if (mapaCurtainTimerRef.current) clearTimeout(mapaCurtainTimerRef.current);
    setSelectedCategory(cat);
    setSelectedThemeFilter("all");
    setMapSelectedProjectId(null);
    setIsProyectosPaused(false);
    setActiveProjectId("");
    setAutoCycleMap(cat === "proyectos");
    setThemeDropdownOpen(false);
    setMapaWaveKey((k) => k + 1);
  };

  const heroStats = [
    {
      value: "7,000",
      label: "Árboles Plantados",
      sub: "Reforestación y conservación activa",
    },
    {
      value: "20",
      label: "Infantes Patrocinados",
      sub: "Con oportunidades directas",
    },
    {
      value: "331",
      label: "Libros Donados",
      sub: "Educación y cultura en territorio",
    },
    {
      value: "5",
      label: "Emprendimientos Apoyados",
      sub: "Economía sostenible en marcha",
    },
  ];

  useEffect(() => {
    const statTimer = setInterval(() => {
      setHeroStatIndex((prev) => (prev + 1) % 4);
    }, 3800);
    return () => clearInterval(statTimer);
  }, []);

  useEffect(() => {
    if (isTeamPaused) return;
    const zigZagOrder = [0, 4, 1, 5, 2, 6, 3];
    const teamTimer = setInterval(() => {
      setActiveTeamIndex((prev) => {
        const pos = zigZagOrder.indexOf(prev);
        return zigZagOrder[(pos + 1) % zigZagOrder.length];
      });
    }, 3200);
    return () => clearInterval(teamTimer);
  }, [isTeamPaused]);

  useEffect(() => {
    return () => {
      if (mapaCurtainTimerRef.current) clearTimeout(mapaCurtainTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const applyNavPayload = (payload: { category: "proyectos" | "experiencias" | "empresas"; projectId?: string }) => {
      setAutoCycleMap(false);
      setProvinceCycleIds(null);
      setSelectedCategory(payload.category);
      setSelectedThemeFilter("all");
      if (payload.projectId) {
        setActiveProjectId(payload.projectId);
        setMapSelectedProjectId(payload.projectId);
      } else {
        setActiveProjectId("");
        setMapSelectedProjectId(null);
      }
    };

    try {
      const pending = sessionStorage.getItem("fap_pending_mapa_nav");
      if (pending) {
        sessionStorage.removeItem("fap_pending_mapa_nav");
        applyNavPayload(JSON.parse(pending));
      }
    } catch {
      // ignore storage errors
    }

    const handleMapaNav = (e: Event) => {
      const customEvent = e as CustomEvent<{ category: "proyectos" | "experiencias" | "empresas"; projectId?: string }>;
      if (customEvent.detail) {
        applyNavPayload(customEvent.detail);
      }
    };

    window.addEventListener("fap:nav-mapa", handleMapaNav);
    return () => window.removeEventListener("fap:nav-mapa", handleMapaNav);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(e.target as Node)) {
        setThemeDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const nosotrosGalleryPool = [
    { img: nosotrosImg1, alt: "Siembra directa de plántula en territorio" },
    { img: nosotrosImg2, alt: "Invernadero escolar y comunitario" },
    { img: nosotrosImg3, alt: "Producción sostenible de café" },
    { img: nosotrosImg4, alt: "Reforestación con especies nativas" },
    { img: nosotrosImg5, alt: "Brigada comunitaria en territorio" },
  ];

  // Precarga silenciosa de las fotos del collage de #nosotros para evitar demoras al rotar
  useEffect(() => {
    nosotrosGalleryPool.forEach((item) => {
      const img = new Image();
      img.src = getImageSrc(item.img);
    });
  }, []);

  // Los textos rotan cada 3s; si el usuario se queda sobre uno, se pausa y al salir continúa desde ese
  useEffect(() => {
    if (isNosotrosPaused) return;
    const textTimer = setInterval(() => {
      setActiveExpandedId((prev) => ((prev ?? -1) + 1) % aboutItemsList.length);
    }, 3000);
    return () => clearInterval(textTimer);
  }, [isNosotrosPaused]);

  // Auto-recorrido inicial en el mapa: va pasando cada proyecto en la pestaña de Proyectos
  useEffect(() => {
    if (!autoCycleMap || selectedCategory !== "proyectos") return;
    const projectIds = projectsList.filter((p) => p.category === "proyectos").map((p) => p.id);
    if (projectIds.length === 0) return;

    let step = -1;
    let intervalId: ReturnType<typeof setInterval> | null = null;

    const startTimer = setTimeout(() => {
      const advance = () => {
        step = (step + 1) % projectIds.length;
        const nextId = projectIds[step];
        setActiveProjectId(nextId);
        setMapSelectedProjectId(nextId);
      };
      advance();
      intervalId = setInterval(advance, 4200);
    }, 2400);

    return () => {
      clearTimeout(startTimer);
      if (intervalId) clearInterval(intervalId);
    };
  }, [autoCycleMap, selectedCategory]);

  // Al tocar una provincia con varios proyectos, se van alternando solos mientras siga elegida
  useEffect(() => {
    if (!provinceCycleIds || provinceCycleIds.length < 2) return;
    let step = 0;
    const timer = setInterval(() => {
      step = (step + 1) % provinceCycleIds.length;
      setActiveProjectId(provinceCycleIds[step]);
      setMapSelectedProjectId(provinceCycleIds[step]);
    }, 4200);
    return () => clearInterval(timer);
  }, [provinceCycleIds]);

  useEffect(() => {
    if (mapSelectedProjectId === null) setProvinceCycleIds(null);
  }, [mapSelectedProjectId]);

  useEffect(() => {
    setProvinceCycleIds(null);
  }, [selectedCategory]);

  // Cuando está abierta la lista de Proyectos (marfil), va rotando suavemente cada proyecto
  useEffect(() => {
    if (mapSelectedProjectId !== null) return;
    if (selectedCategory !== "proyectos" || isProyectosPaused) return;

    const visibleIds = projectsList
      .filter(
        (p) =>
          p.category === "proyectos" &&
          (selectedThemeFilter === "all" || p.themeCategory === selectedThemeFilter)
      )
      .map((p) => p.id);

    if (visibleIds.length === 0) return;

    const cycleTimer = setInterval(() => {
      setActiveProjectId((prev) => {
        const idx = visibleIds.indexOf(prev);
        return visibleIds[(idx + 1) % visibleIds.length];
      });
    }, 2600);

    return () => clearInterval(cycleTimer);
  }, [selectedCategory, mapSelectedProjectId, selectedThemeFilter, isProyectosPaused]);

  const visibleMapProjects = selectedCategory
    ? projectsList.filter(
        (p) =>
          p.category === selectedCategory &&
          (selectedCategory !== "proyectos" ||
            selectedThemeFilter === "all" ||
            p.themeCategory === selectedThemeFilter)
      )
    : projectsList.filter((p) => p.category === "proyectos");

  const provinceByProjectId: Record<string, string | string[]> = {
    napo: ["Loja", "Pichincha", "Galápagos"],
    "loma-delgada": "Pastaza",
    "abejas-purunuma": "Loja",
    "chaka-sucua": "Morona Santiago",
    "poesia-gaonesa": "Loja",
    galapagos: "Galápagos",
    aradas: "Loja",
    quito: "Pichincha",
    costa: "Guayas",
  };

  const mapHighlightRegions = visibleMapProjects.flatMap((p) =>
    [provinceByProjectId[p.id] ?? []].flat().map((province) => ({ id: p.id, province }))
  );
  const currentProject = projectsList.find(p => p.id === activeProjectId);
  const hasDarkPhotoBg = true;
  const cutoutBgByProjectId: Record<string, { src: string; alt: string; restOffsetY: number }> = {
    "chaka-sucua": {
      src: "/imagenes/imagenesSF/Aula%20aislada%20con%20alumnos%20y%20profesor.png",
      alt: "Aula aislada con alumnos y profesor",
      restOffsetY: 0,
    },
    "loma-delgada": {
      src: "/imagenes/imagenesSF/paisaje_original_sin_cielo.png",
      alt: "Paisaje de Loma Delgada sin cielo",
      restOffsetY: 115,
    },
    "abejas-purunuma": {
      src: "/imagenes/imagenesSF/paisaje_02_sin_cielo_limpio.png",
      alt: "Paisaje de Abejas Purunuma sin cielo",
      restOffsetY: 115,
    },
  };
  const isExperienciasBg = selectedCategory === "experiencias";
  const isEmpresasBg = selectedCategory === "empresas";
  const activeCutoutBg = isExperienciasBg
    ? {
        src: "/imagenes/imagenesSF/nanobanana-4d193655-cf21-4cdd-a44c-1e6457fd19ac-1798642158528.png",
        alt: "Voluntariado en territorio",
        // Anclada abajo; no supera el alto de la sección (overflow del contenedor la corta)
        restOffsetY: 0,
        softRightFade: false,
        // Más ancha y alta hasta ~centro-derecha; el excedente se corta abajo (overflow)
        objectClass: "object-contain object-left-bottom origin-bottom-left",
        frameClass:
          "absolute left-0 bottom-[-155px] w-[160%] max-w-none h-[192%] will-change-transform select-none",
      }
    : (() => {
        const fallbackId = selectedCategory === "proyectos" ? "loma-delgada" : "";
        const base = cutoutBgByProjectId[mapSelectedProjectId || activeProjectId || fallbackId] ?? null;
        return base
          ? {
              ...base,
              softRightFade: false,
              objectClass: "object-contain object-bottom",
              frameClass: "absolute inset-x-0 bottom-0 w-full h-[116%] will-change-transform select-none",
            }
          : null;
      })();
  const isCutoutBg = activeCutoutBg !== null;
  // Foto de fondo → texto blanco; en Vive la Experiencia y Soluciones para Empresas → verde bosque (marfil)
  const isDarkMapaText = hasDarkPhotoBg && !isExperienciasBg && !isEmpresasBg;

  useEffect(() => {
    if (!activeCutoutBg) return;

    let rafId = 0;
    const updateParallax = () => {
      rafId = 0;
      const section = mapaSectionRef.current;
      const img = mapaParallaxImgRef.current;
      if (!section || !img) return;

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startTop = vh * 0.95;
      const endTop = 0;
      const progress = Math.min(1, Math.max(0, (startTop - rect.top) / (startTop - endTop)));
      const rawOffset = activeCutoutBg.restOffsetY - 130 * (1 - progress);
      // En experiencias evitamos offset negativo para no abrir hueco bajo la imagen
      const offsetY = isExperienciasBg ? Math.max(0, rawOffset) : rawOffset;
      img.style.transform = `translate3d(0, ${offsetY.toFixed(1)}px, 0)`;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(updateParallax);
      }
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [activeCutoutBg, isExperienciasBg]);
  const activeBgPhoto =
    selectedCategory === "proyectos" && !mapSelectedProjectId
      ? "/imagenes/Paisajes%20FAP/20230824_142358.webp"
      : currentProject?.bgPhoto ||
        (selectedCategory === "empresas"
          ? mapaEmpresasImg
          : "/imagenes/Paisajes%20FAP/20230824_142358.webp");

  return (
    <main
      id="inicio"
      className="relative min-h-screen bg-[#F7F2E6] text-[#10120f] selection:bg-[#B7D84B] selection:text-black"
    >
      
      {/* ============================================================== */}
      {/* HEADER / NAVBAR (SIEMPRE ACOMPAÑA Y SE VUELVE VERDE BOSQUE AL BAJAR) */}
      {/* ============================================================== */}
      <SiteHeader />

      {/* ============================================================== */}
      {/* 1. SECCIÓN HERO / PORTADA (VIDEO DE FONDO, TEXTO A LA IZQUIERDA, CIFRA EN LA ESQUINA) */}
      {/* ============================================================== */}
      <section className="relative min-h-screen flex items-end px-6 sm:px-12 lg:px-16 pt-28 pb-10 sm:pb-12 bg-[#0c0e0b] text-white overflow-hidden">
        
        {/* Video de portada a pantalla completa */}
        <div className="absolute inset-0 z-0">
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            poster="/imagenes/Paisajes%20FAP/_DSC2678.webp"
            className="w-full h-full object-cover object-center contrast-[1.03] saturate-[1.04]"
          >
            <source src="/videos/Home%20Video%20FAP.mp4" type="video/mp4" />
          </video>
          {/* Overlay sutil y tenue (solo suaviza el lado izquierdo para leer el título sin oscurecer el paisaje) */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-black/15 to-transparent" />
        </div>

        {/* LADO IZQUIERDO: PEGADO AL BORDE IZQUIERDO, SOLO TÍTULO Y BOTÓN CON APARICIÓN DESDE SU PROPIA LÍNEA */}
        <div className="relative z-10 w-full max-w-4xl text-left space-y-8">
          {/* Título en dos tonos: cada línea emerge desde su propia base sin venir desde abajo */}
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.08] text-white">
            <span className="block overflow-hidden pb-1">
              <span className="animate-line-reveal">Territorios vivos,</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="animate-line-reveal-delay-1 text-[#B7D84B]">futuro compartido</span>
            </span>
          </h1>

          {/* Único Botón de Acción */}
          <div className="overflow-hidden pt-1">
            <div className="animate-line-reveal-delay-2">
              <a
                href="/quiero-ayudar"
                className="inline-flex items-center gap-2 bg-[#142b1f] text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-[#1e3d2d] shadow-xl hover:shadow-[#142b1f]/25 transition-all"
              >
                Quiero ayudar / Donar
                <ArrowUpRight className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* CIFRAS ROTATIVAS EN LA ESQUINITA DERECHA (SIN CAJA/CONTENEDOR) */}
        <div className="absolute right-6 sm:right-10 lg:right-14 bottom-8 z-20 text-white text-right select-none">
          <div key={heroStats[heroStatIndex].label} className="animate-fade-only">
            <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {heroStats[heroStatIndex].value}
            </p>
            <p className="mt-0.5 text-xs sm:text-[13px] font-black tracking-[0.14em] uppercase text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
              {heroStats[heroStatIndex].label}
            </p>
          </div>
        </div>

      </section>

      {/* ============================================================== */}
      {/* 2. QUIÉNES SOMOS (COLLAGE MITAD IZQUIERDA GRANDE Y ROTATIVO + 4 VIÑETAS) */}
      {/* ============================================================== */}
      <section id="nosotros" className="pt-24 pb-[60px] w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center lg:gap-x-4">
          
          {/* Lado izquierdo: collage fijo acoplado en bloque parejo con altura más compacta */}
          <div className="lg:col-span-7 w-full lg:pr-2">
            <div className="grid grid-cols-3 gap-1.5 w-full">
              
              {/* Fila 1: Rectángulo 2:1 (2 cols) + Cuadrado 1:1 (1 col) a la misma altura */}
              <div className="col-span-2 aspect-[2/1] rounded-none overflow-hidden shadow-md bg-neutral-200">
                <CrossfadeImage
                  src={getImageSrc(nosotrosGalleryPool[0].img)}
                  alt={nosotrosGalleryPool[0].alt}
                  className="hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="col-span-1 aspect-square w-full rounded-none overflow-hidden shadow-md bg-neutral-200">
                <CrossfadeImage
                  src={getImageSrc(nosotrosGalleryPool[1].img)}
                  alt={nosotrosGalleryPool[1].alt}
                  className="hover:scale-[1.03] transition-transform duration-700"
                />
              </div>

              {/* Fila 2: Cuadrado 1:1 (1 col) + Rectángulo 2:1 (2 cols) pegados justo debajo */}
              <div className="col-span-1 aspect-square w-full rounded-none overflow-hidden shadow-md bg-neutral-200">
                <CrossfadeImage
                  src={getImageSrc(nosotrosGalleryPool[2].img)}
                  alt={nosotrosGalleryPool[2].alt}
                  className="hover:scale-[1.03] transition-transform duration-700"
                />
              </div>
              <div className="col-span-2 aspect-[2/1] rounded-none overflow-hidden shadow-md bg-neutral-200">
                <CrossfadeImage
                  src={getImageSrc(nosotrosGalleryPool[3].img)}
                  alt={nosotrosGalleryPool[3].alt}
                  className="hover:scale-[1.03] transition-transform duration-700"
                />
              </div>

            </div>
          </div>

          {/* Lado derecho: bloque centrado en su columna para que no quede pegado a las imágenes */}
          <div className="lg:col-span-5 px-6 sm:px-10 lg:px-10 xl:px-14 pt-12 lg:pt-0 flex justify-center">
            <div className="w-full max-w-md space-y-8">
            <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#2E6B3F]">
              <span className="w-2 h-2 rounded-full bg-[#2E6B3F]" />
              Conoce a FAP
            </div>

            {/* Título afirmativo en verde bosque + Mostaza en la línea inferior */}
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#142b1f] leading-tight">
              El territorio florece cuando<br />
              <span className="text-[#E3A72F]">caminamos juntos.</span>
            </h2>

            {/* Las líneas no se estiran hasta el borde: el texto abierto sigue dentro de este ancho y rota en sincronía con las fotos */}
            <div
              className="space-y-2 pt-2 lg:max-w-md"
              onMouseLeave={() => {
                if (hoverIntentTimerRef.current) {
                  clearTimeout(hoverIntentTimerRef.current);
                  hoverIntentTimerRef.current = null;
                }
                setIsNosotrosPaused(false);
              }}
            >
              {aboutItemsList.map((item) => {
                const isExpanded = activeExpandedId === item.id;
                return (
                  <div
                    key={item.id}
                    onMouseEnter={() => {
                      if (hoverIntentTimerRef.current) clearTimeout(hoverIntentTimerRef.current);
                      hoverIntentTimerRef.current = setTimeout(() => {
                        setIsNosotrosPaused(true);
                        setActiveExpandedId(item.id);
                      }, 350);
                    }}
                    onMouseLeave={() => {
                      if (hoverIntentTimerRef.current) {
                        clearTimeout(hoverIntentTimerRef.current);
                        hoverIntentTimerRef.current = null;
                      }
                    }}
                    onClick={() => {
                      if (hoverIntentTimerRef.current) {
                        clearTimeout(hoverIntentTimerRef.current);
                        hoverIntentTimerRef.current = null;
                      }
                      setIsNosotrosPaused(true);
                      setActiveExpandedId(isExpanded ? null : item.id);
                    }}
                    className="pt-3 pb-1 cursor-pointer group"
                  >
                    <div className="flex items-center gap-3.5">
                      {item.icon}
                      <h3 className={`text-xl sm:text-2xl font-bold transition-colors ${isExpanded ? "text-[#2E6B3F]" : "text-[#142b1f] group-hover:text-[#2E6B3F]"}`}>
                        {item.title}
                      </h3>
                    </div>
                    <span className={`mt-2 block h-px bg-[#2E6B3F] transition-all duration-300 ${isExpanded ? "w-full" : "w-0 group-hover:w-16"}`} />
                    <div className={`overflow-hidden transition-all duration-300 ${isExpanded ? "max-h-24 opacity-100 mt-2.5" : "max-h-0 opacity-0"}`}>
                      <p className="text-sm sm:text-base text-neutral-600 leading-relaxed pl-9 line-clamp-2">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
            </div>

          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 4. MAPA TOPOGRÁFICO DE ECUADOR CON GALÁPAGOS & FILTROS (FONDO FULL WIDTH) */}
      {/* ============================================================== */}
      <section
        ref={mapaSectionRef}
        id="mapa"
        className="relative mt-4 sm:mt-6 mb-0 pt-8 pb-12 sm:pt-10 sm:pb-14 w-full px-4 sm:px-8 lg:pl-0 lg:pr-10 overflow-hidden"
      >
        
        {/* Fondo full width: foto normal o aula recortada con parallax al scroll para Apadrina un Niño */}
        <div
          key={`bg-${selectedCategory}-${mapaWaveKey}`}
          className={`absolute inset-0 z-0 pointer-events-none w-full h-full overflow-hidden transition-opacity duration-700 ease-out ${
            hasDarkPhotoBg ? "opacity-100" : "opacity-0"
          } ${mapaWaveKey > 0 ? "animate-radial-reveal" : ""}`}
        >
          {isEmpresasBg ? (
            <div className="absolute inset-0 bg-[#F7F2E6]" />
          ) : activeCutoutBg ? (
            <div className="absolute inset-0 bg-[#F7F2E6]">
              <div
                ref={mapaParallaxImgRef}
                className={activeCutoutBg.frameClass}
                style={
                  activeCutoutBg.softRightFade
                    ? {
                        // Difuminado mínimo solo en el borde derecho (casi imperceptible)
                        maskImage:
                          "linear-gradient(90deg, #000 0%, #000 92%, rgba(0,0,0,0.8) 97%, transparent 100%)",
                        WebkitMaskImage:
                          "linear-gradient(90deg, #000 0%, #000 92%, rgba(0,0,0,0.8) 97%, transparent 100%)",
                      }
                    : undefined
                }
              >
                {isExperienciasBg ? (
                  <div className="relative h-full aspect-square">
                    <img
                      key={activeCutoutBg.src}
                      src={activeCutoutBg.src}
                      alt={activeCutoutBg.alt}
                      className="w-full h-full object-contain animate-crossfade"
                    />
                    <img
                      src="/imagenes/imagenesSF/nanobanana-35a1c581-b587-49f7-ac56-6730aa425027-1798643405959.png"
                      alt="Voluntaria en territorio"
                      className="pointer-events-none absolute left-[16.8%] top-[43.3%] w-[57.2%] h-[57.2%] object-contain animate-crossfade"
                    />
                  </div>
                ) : (
                  <img
                    key={activeCutoutBg.src}
                    src={activeCutoutBg.src}
                    alt={activeCutoutBg.alt}
                    className={`w-full h-full animate-crossfade ${activeCutoutBg.objectClass}`}
                  />
                )}
                {/* Blur solo sobre píxeles de la imagen (experiencias ya trae desenfoque en la foto) */}
                {!isExperienciasBg && (
                  <div
                    className="absolute inset-y-0 left-0 w-[64%] backdrop-blur-[3.5px]"
                    style={{
                      maskImage: "linear-gradient(to right, black 50%, transparent 100%)",
                      WebkitMaskImage: "linear-gradient(to right, black 50%, transparent 100%)",
                    }}
                  />
                )}
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 bg-[#F7F2E6]">
              {/* Foto a pantalla completa otra vez; solo blur suave a la izq. (sin tinte oscuro ni máscara que deje hueco blanco) */}
              <CrossfadeImage
                src={getImageSrc(activeBgPhoto)}
                alt=""
                className="opacity-100"
              />
              <div
                className="absolute inset-y-0 left-0 w-[64%] backdrop-blur-[3.5px]"
                style={{
                  maskImage: "linear-gradient(to right, black 50%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to right, black 50%, transparent 100%)",
                }}
              />
            </div>
          )}
        </div>

        <div className="relative z-10 w-full">
          {/* PESTAÑAS SUPERIORES DE CATEGORÍAS (CENTRADAS Y LÍNEA AJUSTADA AL ANCHO DE LAS PESTAÑAS) */}
          <div className="relative z-30 w-full flex justify-center px-4 mt-7 sm:mt-9 mb-2">
            <div className="inline-flex flex-wrap justify-center items-center gap-6 sm:gap-10 border-b border-[#142b1f]/20">
              {(["proyectos", "experiencias", "empresas"] as const).map((cat) => {
                const isActiveTab = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => switchMapaCategory(cat)}
                    className={`pb-3 text-sm sm:text-base font-bold tracking-tight transition-colors border-b-2 -mb-px cursor-pointer ${
                      isActiveTab
                        ? "border-[#142b1f] text-[#142b1f]"
                        : "border-transparent text-[#142b1f]/60 hover:text-[#142b1f]"
                    }`}
                  >
                    {{
                      proyectos: "Proyectos",
                      experiencias: "Voluntariado",
                      empresas: "Soluciones para Empresas",
                    }[cat]}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            key={`content-${selectedCategory}-${mapaWaveKey}`}
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-4 items-center ${
              mapaWaveKey > 0 ? "animate-radial-reveal" : ""
            }`}
          >
            
            {/* LADO IZQUIERDO: MAPA TOPOGRÁFICO O IMAGEN DE VOLUNTARIADO EN "VIVE LA EXPERIENCIA" */}
            <div className="lg:col-span-7 relative flex flex-col items-start justify-center lg:pl-[70px] lg:-mt-10">
              {selectedCategory === "experiencias" ? (
                /* Misma caja/aspecto que EcuadorMap para conservar el alto de la sección */
                <div
                  className="relative mx-auto lg:mx-0 w-[calc(100%-50px)] max-w-[820px] select-none"
                  aria-hidden
                >
                  <div className="relative mx-auto aspect-[1.04/1] w-full" />
                </div>
              ) : selectedCategory === "empresas" ? (
                <div className="relative mx-auto lg:mx-0 lg:ml-10 w-[calc(100%-50px)] max-w-[820px] lg:aspect-[1.04/1] flex items-center select-none">
                  <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 items-stretch">
                    {[
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/12.png",
                        alt: "Equality in Tourism International",
                        title: "Equality in Tourism",
                        description:
                          "Certificación internacional que reconoce la equidad de género y el liderazgo de las mujeres en el turismo sostenible.",
                        backBg: "bg-[#e5efe3]",
                        imgClass: "h-full w-full object-contain",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/14.png",
                        alt: "Tripadvisor Travelers' Choice Awards 2024",
                        title: "Travelers' Choice 2024",
                        description:
                          "Distinción de Tripadvisor al ubicarse entre el 10% de las experiencias mejor valoradas a nivel mundial.",
                        backBg: "bg-[#d9efe7]",
                        imgClass: "h-full w-full object-contain scale-[1.9]",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/TourCert-Qualified%20LOGO.png",
                        alt: "TourCert Qualified",
                        title: "TourCert Qualified",
                        description:
                          "Acreditación internacional en responsabilidad social empresarial y turismo sostenible certificado.",
                        backBg: "bg-[#f4e7e4]",
                        imgClass: "h-full w-full object-contain scale-[1.08]",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/south-americas-leading-green-tour-operator-2026-winner-shield-256.png",
                        alt: "South America's Leading Green Tour Operator 2026",
                        title: "World Travel Awards 2026",
                        description:
                          "Ganador como Operador Turístico Verde Líder de Sudamérica por su impacto positivo y conservación.",
                        backBg: "bg-[#f6ecd4]",
                        imgClass: "h-full w-full object-contain",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/Queer%20Destinations%202025-2026%20LOGO.png",
                        alt: "Queer Destinations 2025-2026",
                        title: "Queer Destinations",
                        description:
                          "Certificación que acredita espacios seguros, inclusivos y libres de discriminación para la comunidad LGBTQ+.",
                        backBg: "bg-[#eae7e0]",
                        imgClass: "h-full w-full object-contain scale-[1.05]",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/13.png",
                        alt: "Travelife Certified",
                        title: "Travelife Certified",
                        description:
                          "Máximo reconocimiento en sostenibilidad turística por gestión ambiental, social y operación responsable.",
                        backBg: "bg-[#f5ebd6]",
                        imgClass: "h-full w-full object-contain scale-[1.12]",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/16.png",
                        alt: "Calidad Turística Distintivo Q",
                        title: "Distintivo Q",
                        description:
                          "Sello de Calidad Turística que avala altos estándares de servicio, seguridad y mejora continua.",
                        backBg: "bg-[#dcedee]",
                        imgClass: "h-full w-full object-contain scale-[1.8]",
                      },
                      {
                        src: "/imagenes/logos/Logos%20Asesoria%20en%20Sostenibilidad/15.png",
                        alt: "Tripadvisor Travelers' Choice Awards 2025",
                        title: "Travelers' Choice 2025",
                        description:
                          "Reconocimiento consecutivo basado en reseñas sobresalientes de viajeros por calidad y compromiso sostenible.",
                        backBg: "bg-[#d9efe7]",
                        imgClass: "h-full w-full object-contain scale-[1.9]",
                      },
                    ].map((logo) => (
                      <div
                        key={logo.src}
                        className="relative h-44 sm:h-52 lg:h-60 flex items-center justify-center p-1.5"
                      >
                        <div
                          tabIndex={0}
                          className="group relative w-full h-full flex items-center justify-center outline-none cursor-pointer"
                        >
                          {/* Tarjeta trasera: asoma en reposo y pasa al frente con la descripción al hacer hover */}
                          <div
                            className={`absolute inset-0 translate-x-1.5 translate-y-1.5 ${logo.backBg} border border-[#142b1f]/45 transition-all duration-300 ease-out group-hover:translate-x-0 group-hover:translate-y-0 group-hover:z-20 group-hover:border-[#142b1f]/75 group-focus-within:translate-x-0 group-focus-within:translate-y-0 group-focus-within:z-20 flex flex-col justify-center p-3 sm:p-3.5`}
                          >
                            <div className="opacity-0 translate-y-1 transition-all duration-300 ease-out group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0">
                              <span className="block text-[9px] sm:text-[10px] font-semibold uppercase tracking-[0.14em] text-[#142b1f]/65 mb-1">
                                Certificación
                              </span>
                              <h4 className="text-xs sm:text-sm font-semibold text-[#142b1f] leading-tight mb-1.5">
                                {logo.title}
                              </h4>
                              <p className="text-[11px] sm:text-xs text-[#142b1f]/85 leading-snug">
                                {logo.description}
                              </p>
                            </div>
                          </div>

                          {/* Tarjeta frontal con el logo */}
                          <div className="relative z-10 w-full h-full bg-white border border-[#142b1f]/70 flex items-center justify-center p-2 transition-all duration-300 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:opacity-0 group-focus-within:-translate-x-1 group-focus-within:-translate-y-1 group-focus-within:opacity-0 overflow-hidden">
                            <img
                              src={logo.src}
                              alt={logo.alt}
                              className={`${logo.imgClass} mix-blend-multiply`}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <EcuadorMap
                  projects={visibleMapProjects}
                  activeProjectId={activeProjectId}
                  highlightRegions={mapHighlightRegions}
                  showLegend={false}
                  darkBg={isDarkMapaText}
                  onSelectProject={(proj) => {
                    setAutoCycleMap(false);
                    setProvinceCycleIds(null);
                    setActiveProjectId(proj.id);
                    setSelectedCategory(proj.category);
                    setMapSelectedProjectId(proj.id);
                  }}
                  onSelectProvince={(provinceProjects) => {
                    const first = provinceProjects[0];
                    setAutoCycleMap(false);
                    setProvinceCycleIds(provinceProjects.map((p) => p.id));
                    setActiveProjectId(first.id);
                    setSelectedCategory(first.category);
                    setMapSelectedProjectId(first.id);
                  }}
                />
              )}
            </div>

            {/* LADO DERECHO: DISEÑO FINO Y FORMAL (CENTRADO ENTRE EL MAPA Y EL BORDE DERECHO) */}
            <div className={`lg:col-span-5 space-y-5 ${mapSelectedProjectId ? "lg:self-end lg:pb-24 lg:pl-12 lg:pr-8" : isExperienciasBg ? "lg:pl-[70px] lg:pr-12 xl:pr-16" : "lg:pl-0 lg:pr-12 xl:pr-16"} ${isDarkMapaText ? "drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]" : ""}`}>
              
              {/* ENCABEZADO (se oculta en vista de punto seleccionado para dejar solo la ficha limpia abajo) */}
              {!mapSelectedProjectId && (
                <div className="space-y-3">
                  <div className={`inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase ${isDarkMapaText ? "text-white/90" : "text-[#2E6B3F]"}`}>
                    <span className={`w-2 h-2 rounded-full ${isDarkMapaText ? "bg-[#75B346]" : "bg-[#2E6B3F]"}`} />
                    Territorio de Acción
                  </div>

                  <h2
                    key={`title-${selectedCategory}`}
                    className={`${isExperienciasBg ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl lg:text-4xl"} font-extrabold tracking-tight leading-tight animate-fadeIn ${isDarkMapaText ? "text-white" : "text-[#142b1f]"}`}
                  >
                    {categoryLabels[selectedCategory]}
                  </h2>
                </div>
              )}

              {mapSelectedProjectId ? (
                /* 2. SI ENTRÓ DESDE EL MAPA: ESTILO MINIMALISTA (BARRA VERTICAL + CATEGORÍA EN PEQUEÑO + TÍTULO DEL PROYECTO + TEXTO ABAJO + FLECHA) */
                (() => {
                  const proj = projectsList.find(p => p.id === mapSelectedProjectId) || currentProject || projectsList[0];
                  const projCategoryTitle = proj.themeCategory
                    ? themeCategoryLabels[proj.themeCategory]
                    : categoryLabels[proj.category];
                  return (
                    <div key={proj.id} className="pt-1 animate-fadeIn space-y-4">
                      <Link
                        href={proj.ctaLink}
                        onClick={() => setAutoCycleMap(false)}
                        className={`block border-l-2 pl-3.5 py-0.5 group cursor-pointer ${isDarkMapaText ? "border-[#B7D84B]" : "border-[#2E6B3F]"}`}
                      >
                        <span className={`block text-[10px] font-bold uppercase tracking-widest ${isDarkMapaText ? "text-[#B7D84B]" : "text-[#2E6B3F]"}`}>
                          {projCategoryTitle}
                        </span>
                        <div className="mt-1 flex items-center justify-start gap-2.5">
                          <h3 className={`relative text-xl sm:text-2xl lg:text-[26px] font-extrabold transition-colors leading-snug ${isDarkMapaText ? "text-white group-hover:text-[#B7D84B]" : "text-[#142b1f] group-hover:text-[#2E6B3F]"}`}>
                            {proj.name}
                            <span
                              className={`absolute left-0 -bottom-0.5 h-[2px] w-0 group-hover:w-full transition-all duration-300 ${
                                isDarkMapaText ? "bg-[#B7D84B]" : "bg-[#2E6B3F]"
                              }`}
                              aria-hidden
                            />
                          </h3>
                          <svg
                            className={`w-7 h-7 transition-all shrink-0 group-hover:translate-x-1.5 ${isDarkMapaText ? "text-white group-hover:text-[#B7D84B]" : "text-[#142b1f] group-hover:text-[#2E6B3F]"}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M9 18l6-6-6-6" />
                          </svg>
                        </div>
                      </Link>

                      <div className="pt-2 pl-3.5 flex flex-wrap items-center justify-start gap-2.5 text-xs">
                        <button
                          onClick={() => {
                            setMapSelectedProjectId(null);
                            setSelectedThemeFilter("all");
                            setIsProyectosPaused(false);
                            setActiveProjectId("");
                            setAutoCycleMap(true);
                          }}
                          className={`relative inline-flex items-center gap-1.5 font-bold transition-colors cursor-pointer group ${
                            isDarkMapaText
                              ? "text-white/85 hover:text-white"
                              : "text-[#142b1f]/70 hover:text-[#142b1f]"
                          }`}
                        >
                          <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
                          Volver a proyectos
                          <span
                            className={`absolute left-0 -bottom-0.5 h-[2px] w-0 group-hover:w-full transition-all duration-300 ${
                              isDarkMapaText ? "bg-white" : "bg-[#142b1f]"
                            }`}
                            aria-hidden
                          />
                        </button>
                      </div>
                    </div>
                  );
                })()
              ) : (
                /* 3. SI DIO CLIC EN UNA CATEGORÍA: SALEN DIRECTO SUS PROYECTOS (EN PROYECTOS: FONDO MARFIL, NUMERADOS, ROTANDO COMO EL TEXTO DE NOSOTROS) */
                <div key={`list-${selectedCategory}`} className="space-y-4 animate-fadeIn">
                  {selectedCategory === "proyectos" && (
                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                      <span className={`text-[11px] font-bold uppercase tracking-widest shrink-0 ${isDarkMapaText ? "text-[#B7D84B]" : "text-[#2E6B3F]"}`}>
                        Filtrar por categoría
                      </span>

                      <div ref={themeDropdownRef} className="relative">
                        <button
                          type="button"
                          onClick={() => setThemeDropdownOpen((prev) => !prev)}
                          className={`inline-flex items-center gap-2.5 border-b py-1.5 text-sm font-bold transition-colors cursor-pointer ${
                            isDarkMapaText
                              ? "border-white/40 hover:border-[#B7D84B] text-white"
                              : "border-black/25 hover:border-[#2E6B3F] text-[#142b1f]"
                          }`}
                        >
                          <span className="truncate max-w-[230px] sm:max-w-[270px]">
                            {selectedThemeFilter === "all"
                              ? "Todas las categorías"
                              : themeCategoryLabels[selectedThemeFilter]}
                          </span>
                          <svg
                            className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                              isDarkMapaText ? "text-[#B7D84B]" : "text-[#2E6B3F]"
                            } ${themeDropdownOpen ? "rotate-180" : ""}`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M6 9l6 6 6-6" />
                          </svg>
                        </button>

                        {themeDropdownOpen && (
                          <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 rounded-xl bg-[#F7F2E6]/98 backdrop-blur-md border border-black/15 shadow-xl py-1.5 z-30 animate-fadeIn">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedThemeFilter("all");
                                setThemeDropdownOpen(false);
                                setActiveProjectId("");
                              }}
                              className={`w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                selectedThemeFilter === "all"
                                  ? "bg-[#142b1f] text-[#B7D84B]"
                                  : "text-[#142b1f] hover:bg-[#142b1f]/10"
                              }`}
                            >
                              <span>Todas las categorías</span>
                              {selectedThemeFilter === "all" && (
                                <span className="w-1.5 h-1.5 rounded-full bg-[#B7D84B] shrink-0" />
                              )}
                            </button>
                            {(["conservacion", "desarrollo", "cultura"] as const).map((theme) => {
                              const isSelected = selectedThemeFilter === theme;
                              return (
                                <button
                                  key={theme}
                                  type="button"
                                  onClick={() => {
                                    setSelectedThemeFilter(theme);
                                    setThemeDropdownOpen(false);
                                    setActiveProjectId("");
                                  }}
                                  className={`w-full text-left px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                                    isSelected
                                      ? "bg-[#142b1f] text-[#B7D84B]"
                                      : "text-[#142b1f] hover:bg-[#142b1f]/10"
                                  }`}
                                >
                                  <span>{themeCategoryLabels[theme]}</span>
                                  {isSelected && (
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#B7D84B] shrink-0" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <div
                    className="space-y-1 pt-2"
                    onMouseLeave={() => {
                      if (projHoverIntentRef.current) {
                        clearTimeout(projHoverIntentRef.current);
                        projHoverIntentRef.current = null;
                      }
                      setIsProyectosPaused(false);
                    }}
                  >
                    {projectsList
                      .filter(
                        (p) =>
                          p.category === selectedCategory &&
                          (selectedCategory !== "proyectos" ||
                            selectedThemeFilter === "all" ||
                            p.themeCategory === selectedThemeFilter)
                      )
                      .map((proj, index) => {
                        const isMapActive = activeProjectId === proj.id;
                        return (
                          <div
                            key={proj.id}
                            onMouseEnter={() => {
                              if (selectedCategory !== "proyectos") return;
                              if (projHoverIntentRef.current) clearTimeout(projHoverIntentRef.current);
                              projHoverIntentRef.current = setTimeout(() => {
                                setIsProyectosPaused(true);
                                setActiveProjectId(proj.id);
                              }, 350);
                            }}
                            onMouseLeave={() => {
                              if (projHoverIntentRef.current) {
                                clearTimeout(projHoverIntentRef.current);
                                projHoverIntentRef.current = null;
                              }
                            }}
                            onClick={() => {
                              setIsProyectosPaused(true);
                              setActiveProjectId(proj.id);
                            }}
                            className={`transition-all duration-300 group cursor-pointer ${isMapActive ? "py-3" : "py-2"}`}
                          >
                            <div className="flex items-center justify-start gap-1.5">
                              <div className={`min-w-0 pl-3 transition-all duration-300 ${
                                isMapActive
                                  ? isDarkMapaText ? "border-l-[3px] border-[#B7D84B]" : "border-l-[3px] border-[#2E6B3F]"
                                  : isDarkMapaText ? "border-l-2 border-white/25 group-hover:border-[#B7D84B]" : "border-l-2 border-black/15 group-hover:border-[#2E6B3F]"
                              }`}>
                                {proj.themeCategory && (
                                  <span
                                    className={`block overflow-hidden text-[10px] font-bold uppercase tracking-widest transition-all duration-300 ${
                                      isMapActive
                                        ? isDarkMapaText
                                          ? "max-h-6 opacity-100 mb-0.5 text-[#B7D84B]"
                                          : "max-h-6 opacity-100 mb-0.5 text-[#2E6B3F]"
                                        : "max-h-0 opacity-0"
                                    }`}
                                  >
                                    {themeCategoryLabels[proj.themeCategory]}
                                  </span>
                                )}
                                <div className="flex items-center gap-2.5">
                                  <span
                                    className={`text-xs font-extrabold tabular-nums shrink-0 transition-colors ${
                                      isDarkMapaText
                                        ? "text-white"
                                        : isMapActive ? "text-[#2E6B3F]" : "text-[#2E6B3F]/80"
                                    }`}
                                  >
                                    {index + 1}.
                                  </span>
                                  <span
                                    className={`font-bold transition-all duration-300 ${
                                      isMapActive
                                        ? isDarkMapaText
                                          ? "text-lg sm:text-xl text-white"
                                          : "text-lg sm:text-xl text-[#142b1f]"
                                        : isDarkMapaText
                                          ? "text-base sm:text-lg text-white"
                                          : "text-base sm:text-lg text-[#142b1f]"
                                    }`}
                                  >
                                    {proj.name}
                                  </span>
                                </div>
                              </div>
                              <Link
                                href={proj.ctaLink}
                                onClick={(e) => e.stopPropagation()}
                                aria-label={`Ir a ${proj.name}`}
                                className={`inline-flex items-center transition-colors shrink-0 ${
                                  isDarkMapaText
                                    ? "text-white"
                                    : "text-[#2E6B3F]"
                                }`}
                              >
                                <svg
                                  className={`transition-transform group-hover:translate-x-1 ${isMapActive ? "w-7 h-7" : "w-5 h-5"}`}
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth={isMapActive ? "3" : "2.5"}
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M9 18l6-6-6-6" />
                                </svg>
                              </Link>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              )}

            </div>

          </div>

        </div>
      </section>

      {/* ============================================================== */}
      {/* 5. LOGOS DE ALIANZAS Y PATROCINADORES EN MOVIMIENTO CONTINUO */}
      {/* ============================================================== */}
      <section className="w-full bg-[#142b1f] text-white py-[49px] sm:py-[65px] px-6 sm:px-10 lg:px-12">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-stretch gap-5 md:gap-7 lg:gap-8">
            <div className="flex w-[250px] shrink-0 flex-col items-center justify-center gap-2 pl-4 sm:w-[300px] sm:pl-8 lg:w-[430px] lg:pl-[142px]">
              <p className={sponsorLabelClass}>Patrocinador principal</p>
              <div className="flex h-[190px] w-[190px] items-center justify-center sm:h-[210px] sm:w-[210px]">
                <img
                  src={mainSponsorLogo.src}
                  alt={mainSponsorLogo.alt}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2 lg:mr-10">
            <p className={`${sponsorLabelClass} pl-4 sm:pl-5`}>Aliados</p>
            <div className="relative flex min-h-0 min-w-0 flex-1 items-center overflow-hidden">
              <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#142b1f] to-transparent sm:w-12" />
              <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#142b1f] to-transparent sm:w-12" />
              <DraggableMarquee durationSeconds={56}>
                {[0, 1].map((copy) => (
                  <div
                    key={copy}
                    className="flex shrink-0 items-center gap-[72px] px-4 sm:gap-[80px] sm:px-5"
                    aria-hidden={copy === 1}
                  >
                    {allianceLogos.map((logo) => (
                      <div
                        key={`${copy}-${logo.alt}`}
                        className={`flex shrink-0 items-center justify-center ${logo.box}`}
                      >
                        <img
                          src={logo.src}
                          alt={copy === 0 ? logo.alt : ""}
                          draggable={false}
                          className={`object-contain opacity-95 transition-opacity hover:opacity-100 ${logo.img}`}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </DraggableMarquee>
            </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================== */}
      {/* 6. EXPERIENCIAS: GALERÍA ESTÁTICA CON TRANSICIÓN SUAVE */}
      {/* ============================================================== */}
      <section id="galeria" className="pt-0 pb-10 sm:pb-12 w-full overflow-hidden">
        <GalleryCarousel />
      </section>

      {/* ============================================================== */}
      {/* 7. NUESTRO EQUIPO (DISEÑO EDITORIAL AMPLIO Y LARGO) */}
      {/* ============================================================== */}
      <section id="equipo" className="pt-10 sm:pt-12 pb-24 px-2 sm:px-6 lg:px-8 w-full max-w-[1800px] mx-auto">
        <div className="max-w-2xl mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#2E6B3F] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#2E6B3F]" />
            Equipo de Trabajo
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#142b1f]">
            Conoce a <span className="text-[#75B346]">nuestro equipo</span>
          </h2>
        </div>

        {/* Personas del equipo: 4 arriba y 3 intercalados en zig-zag abajo */}
        {(() => {
          const teamMembers = [
            {
              name: "Patricio Naranjo",
              role: "Presidente",
              bio: "Lidera la visión institucional, la gobernanza y la representación estratégica de Fundación Amazonía Productiva.",
              img: "/imagenes/Directorio/Patricio.png",
            },
            {
              name: "Flor María Gaona",
              role: "Directora Ejecutiva",
              bio: "Dirige la gestión general, las alianzas y el cumplimiento de los programas territoriales de la fundación.",
              img: "/imagenes/Directorio/Flor.png",
            },
            {
              name: "Frank Alte",
              role: "Primer Vocal",
              bio: "Acompaña la toma de decisiones estratégicas y el fortalecimiento institucional del directorio.",
              img: "/imagenes/Directorio/Frank.png",
            },
            {
              name: "Karen Gudiño",
              role: "Gerente de Proyecto",
              bio: "Coordina la planificación, ejecución y seguimiento de los proyectos en territorio.",
              img: "/imagenes/Directorio/Karen.png",
            },
            {
              name: "María Paula Erazo",
              role: "Gestora de Proyecto",
              bio: "Gestiona actividades en campo, articulación comunitaria y soporte operativo de las iniciativas.",
              img: "/imagenes/Directorio/Pau.png",
            },
            {
              name: "Elmer Romero",
              role: "Desarrollo en IT",
              bio: "Impulsa las soluciones tecnológicas, plataformas digitales y herramientas de seguimiento de impacto.",
              img: "/imagenes/Directorio/Elmer.png",
            },
            {
              name: "Fabricio Ramos",
              role: "Especialista en Comunicación",
              bio: "Comunica el impacto territorial, las historias de campo y las campañas de vinculación de FAP.",
              img: "/imagenes/Directorio/Fabricio.png",
            },
          ];

          const renderMember = (member: (typeof teamMembers)[number], idx: number, extraClass = "") => {
            const isBioOpen = activeTeamIndex === idx;
            return (
              <div
                key={member.name}
                onMouseEnter={() => {
                  setIsTeamPaused(true);
                  setActiveTeamIndex(idx);
                }}
                onClick={() => {
                  setIsTeamPaused(true);
                  setActiveTeamIndex(idx);
                }}
                className={`group flex flex-col items-center text-center cursor-default ${extraClass}`}
              >
                <div className="w-44 h-44 sm:w-48 sm:h-48 lg:w-56 lg:h-56 rounded-full overflow-hidden mb-3">
                  <img
                    src={member.img}
                    alt={member.name}
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  />
                </div>

                <h4 className="font-extrabold text-lg leading-snug tracking-tight text-[#142b1f]">
                  {member.name}
                </h4>
                <p className="text-xs font-bold uppercase tracking-wider text-[#2E6B3F] mt-0.5">
                  {member.role}
                </p>
                <p
                  className={`text-xs text-[#3b473f] leading-relaxed pt-2 mt-2 border-t border-[#142b1f]/15 max-w-[240px] transition-opacity duration-500 ${
                    isBioOpen ? "opacity-100" : "opacity-0"
                  }`}
                >
                  {member.bio}
                </p>
              </div>
            );
          };

          const bottomSpanClasses = [
            "md:col-start-2 md:col-span-2",
            "md:col-start-4 md:col-span-2",
            "md:col-start-6 md:col-span-2",
          ];

          return (
            <div onMouseLeave={() => setIsTeamPaused(false)}>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-14 lg:gap-24 xl:gap-32">
                {teamMembers.slice(0, 4).map((member, idx) => renderMember(member, idx))}
              </div>
              <div className="mt-2 md:-mt-12 lg:-mt-16 grid grid-cols-1 sm:grid-cols-3 md:grid-cols-8 gap-14 lg:gap-24 xl:gap-32">
                {teamMembers.slice(4, 7).map((member, idx) => renderMember(member, idx + 4, bottomSpanClasses[idx]))}
              </div>
            </div>
          );
        })()}

      </section>

      <SiteFooter />

    </main>
  );
}
