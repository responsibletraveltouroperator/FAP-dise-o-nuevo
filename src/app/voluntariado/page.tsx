"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

function ArrowUpRight({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 17L17 7M7 7h10v10" />
    </svg>
  );
}

const volunteerStats = [
  { value: "3", label: "Regiones Activas" },
  { value: "7,000", label: "Árboles Plantados" },
  { value: "5", label: "Años de Cuidado" },
];

const testimonials = [
  {
    name: "Aurore Colin",
    origin: "Economista especialista en cambio climático",
    destination: "Las Aradas, Loja",
    duration: "5 semanas",
    focus: "Reforestación y educación ambiental",
    quote:
      "Trabajo en Francia en el ámbito de la protección del clima y decidí colaborar en el proyecto de reforestación en Las Aradas, en el cual ayudé en la escuela primaria y en la de educación secundaria con clases de inglés y talleres medioambientales. Recibí una acogida muy cálida por parte de todos, participé en fiestas, cenas del pueblo y fui invitada a comer en casas de los habitantes locales. Realizaba mis actividades en el bosque o en la montaña, recorriendo la zona con los forestales en distintas excursiones. El voluntariado fue una experiencia realmente inolvidable y enriquecedora, que me permitió estrechar vínculos con la gente de la zona en tan solo cinco semanas, por lo que cada actividad se siente muy auténtica y existe una conexión humana real. Hay que animarse y tener motivación, así como ganas de descubrir, conocer y, sobre todo, de proteger el medio ambiente; para mí, es la experiencia de voluntariado ideal. ¡Fue absolutamente fantástico!",
    img: "/imagenes/voluntariado/aurore-perfil.png",
    photos: [
      { src: "/imagenes/voluntariado/pdf_img_01_1152x2048.jpg", alt: "Aurore en jornada de campo en Las Aradas" },
      { src: "/imagenes/voluntariado/pdf_img_02_1600x1204.jpg", alt: "Aurore impartiendo taller ambiental en escuela" },
      { src: "/imagenes/voluntariado/pdf_img_03_1536x2048.jpg", alt: "Plántula nativa en montaña de Las Aradas" },
      { src: "/imagenes/voluntariado/pdf_img_04_1152x2048.jpg", alt: "Siembra directa en campo" },
      { src: "/imagenes/voluntariado/pdf_img_05_1152x2048.jpg", alt: "Fauna local durante recorrido en bosque" },
      { src: "/imagenes/voluntariado/pdf_img_06_1152x2048.jpg", alt: "Excursión en río y montaña" },
    ],
  },
  {
    name: "Luigi Comelli",
    origin: "Estudiante de maestría en ciencia forestal",
    destination: "Fincas FAP",
    duration: "Estancia en campo",
    focus: "Censo 2025 e invernadero",
    quote:
      "Encontré esta oportunidad en internet, me gusta que la fundación no solo abarque temas de sostenibilidad, sino también el trabajo con las personas, la gente aquí es muy amable y cálida. Trabajé de cerca con Danilo, un habitante local, quien me mostró las plantas de la zona, juntos realizamos el censo de árboles plantados de 2025 y construimos un invernadero para reforestar una de las fincas de la fundación. Me encantó que en esta experiencia pude conocer nuevas culturas, salir de mi zona de confort, aprender sobre la época de cosechas y degustar frutas únicas, al igual que su delicioso café. Fue muy lindo y emocionante mi tiempo aquí, me llevo un recuerdo muy hermoso, ya que es como hacer un voluntariado con tu familia, es una maravillosa oportunidad para ayudar a otras personas, al medio ambiente y sobre todo, para ver el mundo y mi vida diferente.",
    img: "/imagenes/voluntariado/luigi-perfil.png",
    photos: [
      { src: "/imagenes/voluntariado/pdf_img_07_1204x1600.jpg", alt: "Luigi compartiendo con estudiantes en la escuela" },
      { src: "/imagenes/voluntariado/pdf_img_08_922x2048.jpg", alt: "Censo y revisión de plántulas en campo" },
      { src: "/imagenes/voluntariado/pdf_img_09_2048x1367.jpg", alt: "Construcción de invernadero en finca" },
      { src: "/imagenes/voluntariado/pdf_img_10_922x2048.jpg", alt: "Recorrido en montaña con el equipo local" },
      { src: "/imagenes/voluntariado/pdf_img_11_2048x1367.jpg", alt: "Cosecha de frutas en la zona" },
      { src: "/imagenes/voluntariado/pdf_img_12_1204x1600.jpg", alt: "Convivencia y cocina compartida" },
    ],
  },
];

const volunteerPlaces = [
  {
    id: "aradas",
    region: "Sierra Sur · Loja",
    name: "San Antonio de las Aradas",
    duration: "2 a 8 semanas · Convivencia comunitaria",
    activities: "Vivero comunitario, huertos agroforestales, bioconstrucción y restauración hídrica.",
    detail:
      "Convivencia directa con familias productoras en zonas de montaña, apoyando la producción de plántulas nativas, preparación de suelo y jornadas de siembra en fincas afectadas.",
    fieldTasks: [
      "Preparación de sustrato y cuidado de plántulas nativas en el vivero escolar y comunitario.",
      "Siembra en sistemas agroforestales junto a familias caficultoras y fincas locales.",
      "Apoyo en huertos familiares, bioconstrucción y cuidado de fuentes hídricas.",
    ],
    img: "/imagenes/Acciones%20FAP/IMG_1083.webp",
  },
  {
    id: "galapagos",
    region: "Región Insular · Santa Cruz",
    name: "Islas Galápagos",
    duration: "1 a 4 semanas · Conservación insular",
    activities: "Control de especies invasoras, siembra de Scalesia y educación ambiental.",
    detail:
      "Inmersión en conservación insular junto a actores locales: erradicación de flora invasora, plantación dentro de perímetros protegidos y jornadas de limpieza costera.",
    fieldTasks: [
      "Control manual de especies vegetales invasoras que desplazan al bosque nativo.",
      "Siembra de Scalesia endémica dentro de perímetros de restauración en Santa Cruz.",
      "Jornadas de limpieza costera y talleres de educación ambiental con la comunidad.",
    ],
    img: "/imagenes/Acciones%20FAP/IMG_6317.webp",
  },
  {
    id: "amazonia",
    region: "Amazonía · Napo y Pastaza",
    name: "Corredores Amazónicos",
    duration: "2 a 6 semanas · Brigadas de campo",
    activities: "Reforestación de riberas, monitoreo técnico y acompañamiento comunitario.",
    detail:
      "Apoyo en brigadas de campo junto a comunidades locales para recuperar bordes ribereños, registrar árboles georreferenciados y fortalecer cadenas de comercio justo.",
    fieldTasks: [
      "Reforestación de riberas y corredores ecológicos con especies nativas amazónicas.",
      "Registro fotográfico, georreferenciación y limpieza de parcelas en monitoreo.",
      "Intercambio cultural con emprendimientos locales de cacao y comercio justo.",
    ],
    img: "/imagenes/Acciones%20FAP/IMG_1158.webp",
  },
];

export default function VoluntariadoPage() {
  const [statIndex, setStatIndex] = useState(0);
  const [activePlaceId, setActivePlaceId] = useState(volunteerPlaces[0].id);

  useEffect(() => {
    const timer = setInterval(() => {
      setStatIndex((prev) => (prev + 1) % volunteerStats.length);
    }, 3800);
    return () => clearInterval(timer);
  }, []);

  const activePlace =
    volunteerPlaces.find((p) => p.id === activePlaceId) ?? volunteerPlaces[0];

  return (
    <main className="min-h-screen bg-[#F7F2E6] text-[#0c0e0b] font-sans selection:bg-[#2DD4BF]/30 selection:text-[#0c0e0b]">
      <SiteHeader />

      {/* 1. HERO / PORTADA (MISMA ESTRUCTURA DEL HOME, CON TURQUESA) */}
      <section className="relative min-h-screen flex items-end px-6 sm:px-12 lg:px-16 pt-28 pb-10 sm:pb-12 bg-[#0c0e0b] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/imagenes/Acciones%20FAP/20230824_102414.webp"
            alt="Voluntarios de Fundación Amazonía Productiva en campo"
            className="w-full h-full object-cover object-center contrast-[1.03] saturate-[1.04]"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-4xl text-left space-y-8">
          <h1 className="text-5xl sm:text-7xl lg:text-8xl font-extrabold tracking-tight leading-[1.08] text-white">
            <span className="block overflow-hidden pb-1">
              <span className="animate-line-reveal">Manos en territorio,</span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span className="animate-line-reveal-delay-1 text-[#2DD4BF]">impacto compartido</span>
            </span>
          </h1>

          <div className="overflow-hidden pt-1">
            <div className="animate-line-reveal-delay-2">
              <Link
                href="/quiero-ayudar"
                className="inline-flex items-center gap-2 bg-[#142b1f] text-white px-8 py-4 rounded-xl font-bold text-base hover:bg-[#1e3d2d] shadow-xl hover:shadow-[#142b1f]/25 transition-all"
              >
                Postular al voluntariado
                <ArrowUpRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </div>

        <div className="absolute right-6 sm:right-10 lg:right-14 bottom-8 z-20 text-white text-right select-none">
          <div key={volunteerStats[statIndex].label} className="animate-fade-only">
            <p className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {volunteerStats[statIndex].value}
            </p>
            <p className="mt-0.5 text-xs sm:text-[13px] font-black tracking-[0.14em] uppercase text-white drop-shadow-[0_1px_6px_rgba(0,0,0,0.65)]">
              {volunteerStats[statIndex].label}
            </p>
          </div>
        </div>
      </section>

      {/* 2. TESTIMONIOS (CÍRCULO GRANDE A UN LADO Y TEXTO AL OTRO, SIN CONTENEDORES) */}
      <section id="testimonios" className="py-20 sm:py-24 px-6 sm:px-10 lg:px-14 max-w-[1440px] mx-auto">
        <div className="max-w-2xl mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#0F766E] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#14B8A6]" />
            Testimonios en campo
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#142b1f]">
            Voces de quienes <span className="text-[#0D9488]">vivieron la experiencia</span>
          </h2>
        </div>

        <div className="divide-y divide-[#142b1f]/15 border-t border-b border-[#142b1f]/15">
          {testimonials.map((t, idx) => {
            const imageFirst = idx % 2 === 0;
            return (
              <article
                key={t.name}
                className="py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-14 items-center"
              >
                <div
                  className={`md:col-span-5 flex flex-col items-center text-center ${
                    imageFirst ? "md:order-1" : "md:order-2"
                  }`}
                >
                  <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#142b1f] mb-5">
                    {t.name}
                  </h3>
                  <div className="w-64 h-64 sm:w-80 sm:h-80 lg:w-96 lg:h-96 rounded-full overflow-hidden shrink-0">
                    <img
                      src={t.img}
                      alt={t.name}
                      className="w-full h-full object-cover object-center scale-[1.18]"
                    />
                  </div>
                  <p className="max-w-[250px] text-xs sm:text-sm font-bold uppercase tracking-wider leading-snug text-[#0F766E] mt-4">
                    {t.origin}
                  </p>
                </div>

                <div
                  className={`md:col-span-7 space-y-5 ${
                    imageFirst ? "md:order-2" : "md:order-1"
                  }`}
                >
                  <p className="border-l-2 border-[#14B8A6] pl-5 text-base sm:text-lg leading-relaxed text-[#1f2c24]">
                    “{t.quote}”
                  </p>

                  <dl className="pl-5 flex flex-wrap gap-6 pt-1 text-xs">
                    <div>
                      <dt className="font-bold uppercase tracking-wider text-[#0F766E] text-[10px]">Destino</dt>
                      <dd className="text-[#142b1f] font-semibold mt-0.5">{t.destination}</dd>
                    </div>
                    <div>
                      <dt className="font-bold uppercase tracking-wider text-[#0F766E] text-[10px]">Duración</dt>
                      <dd className="text-[#142b1f] font-semibold mt-0.5">{t.duration}</dd>
                    </div>
                    <div>
                      <dt className="font-bold uppercase tracking-wider text-[#0F766E] text-[10px]">Enfoque</dt>
                      <dd className="text-[#142b1f] font-semibold mt-0.5">{t.focus}</dd>
                    </div>
                  </dl>
                </div>

                {/* Carrusel continuo de fotos de la experiencia debajo del testimonio */}
                <div className="md:col-span-12 md:order-3 w-full overflow-hidden pt-3">
                  <div className="animate-marquee flex items-center gap-3">
                    {[...t.photos, ...t.photos].map((photo, pIdx) => (
                      <div
                        key={`${photo.src}-${pIdx}`}
                        className="w-48 sm:w-56 md:w-60 shrink-0 aspect-[3/4] overflow-hidden"
                      >
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          draggable={false}
                          className="w-full h-full object-cover object-top hover:scale-[1.04] transition-transform duration-500"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. LUGARES DONDE SE HACE (SIN CONTENEDORES, LISTA EDITORIAL + FOTO) */}
      <section id="lugares" className="py-16 sm:py-24 px-6 sm:px-10 lg:px-14 max-w-[1440px] mx-auto border-t border-[#142b1f]/15">
        <div className="max-w-2xl mb-12">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-widest uppercase text-[#0F766E] mb-2">
            <span className="w-2 h-2 rounded-full bg-[#14B8A6]" />
            Territorios activos
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-[#142b1f]">
            Lugares donde <span className="text-[#0D9488]">hacemos voluntariado</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-7">
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                key={activePlace.img}
                src={activePlace.img}
                alt={activePlace.name}
                className="w-full h-full object-cover animate-fade-only"
              />
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-widest text-[#0F766E]">
              {activePlace.region} · {activePlace.name}
            </p>
          </div>

          <div className="lg:col-span-5 divide-y divide-[#142b1f]/15 border-t border-b border-[#142b1f]/15">
            {volunteerPlaces.map((place) => {
              const isSelected = place.id === activePlace.id;
              return (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => setActivePlaceId(place.id)}
                  onMouseEnter={() => setActivePlaceId(place.id)}
                  className="w-full py-5 text-left transition-colors cursor-pointer group"
                >
                  <div
                    className={`pl-4 transition-all duration-300 ${
                      isSelected
                        ? "border-l-[3px] border-[#14B8A6]"
                        : "border-l-2 border-transparent group-hover:border-[#14B8A6]/50"
                    }`}
                  >
                    <span className="block text-[11px] font-bold uppercase tracking-widest text-[#0F766E]">
                      {place.region}
                    </span>
                    <h3
                      className={`mt-1 text-xl font-extrabold transition-colors ${
                        isSelected ? "text-[#142b1f]" : "text-[#142b1f]/70 group-hover:text-[#142b1f]"
                      }`}
                    >
                      {place.name}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#3b473f] leading-relaxed">
                      {isSelected ? place.detail : place.activities}
                    </p>
                    {isSelected && (
                      <div className="mt-3 pt-3 border-t border-[#142b1f]/10 space-y-2">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                          {place.duration} · Qué haces en campo:
                        </span>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-[#1f2c24]">
                          {place.fieldTasks.map((task) => (
                            <li key={task} className="flex items-start gap-2">
                              <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#14B8A6] shrink-0" />
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-12 flex items-center justify-between flex-wrap gap-4">
          <Link
            href="/"
            className="text-sm font-bold text-[#142b1f] hover:text-[#0F766E] transition-colors"
          >
            ← Volver al inicio
          </Link>
          <Link
            href="/quiero-ayudar"
            className="inline-flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-[#0F766E] hover:text-[#142b1f] border-b-2 border-[#14B8A6] pb-1 transition-colors"
          >
            Quiero sumarme como voluntario
            <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
