"use client";

type RegionId = "loja" | "pichincha" | "galapagos";

const REGION_VIEW: Record<
  RegionId,
  { center: [number, number]; zoom: number; label: string; bbox: [number, number, number, number] }
> = {
  loja: {
    center: [-79.4, -4.25],
    zoom: 11,
    label: "Loja",
    bbox: [-79.62, -4.42, -79.18, -4.08],
  },
  pichincha: {
    center: [-78.47, -0.18],
    zoom: 11,
    label: "Pichincha",
    bbox: [-78.65, -0.32, -78.29, -0.04],
  },
  galapagos: {
    center: [-90.35, -0.64],
    zoom: 11,
    label: "Santa Cruz",
    bbox: [-90.5, -0.78, -90.2, -0.5],
  },
};

function resolveRegion(province: string): RegionId {
  const key = province
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (key.includes("galapagos")) return "galapagos";
  if (key.includes("pichincha")) return "pichincha";
  return "loja";
}

/** Mini mapa de calles (OpenStreetMap embed), zoom a la zona. */
export default function ProvinceStreetMiniMap({ province }: { province: string }) {
  const region = resolveRegion(province);
  const view = REGION_VIEW[region];
  const [minLon, minLat, maxLon, maxLat] = view.bbox;
  const [lng, lat] = view.center;

  const src =
    `https://www.openstreetmap.org/export/embed.html` +
    `?bbox=${encodeURIComponent(`${minLon},${minLat},${maxLon},${maxLat}`)}` +
    `&layer=mapnik&marker=${encodeURIComponent(`${lat},${lng}`)}`;

  return (
    <div className="relative h-[7.25rem] w-[9.5rem] shrink-0 overflow-hidden rounded-md border border-[#142b1f]/15 bg-[#dfe8d8] shadow-[0_6px_14px_rgba(20,43,31,0.12)] sm:h-32 sm:w-44">
      <iframe
        title={`Mapa ${view.label}`}
        src={src}
        className="absolute inset-0 h-[calc(100%+24px)] w-full -translate-y-0 border-0"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
      <div className="pointer-events-none absolute bottom-1.5 left-1.5 z-[1] rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#142b1f] shadow-sm">
        {view.label}
      </div>
    </div>
  );
}
