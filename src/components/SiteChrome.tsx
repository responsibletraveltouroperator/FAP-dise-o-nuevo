"use client";

import { useEffect, useState } from "react";
import mountainFooterImage from "@/assets/fap-mountain-footer-pxl.png";
import logoColorImg from "@/assets/fap-logo-color.png";
import logoBlancoImg from "@/assets/fap-logo-blanco.webp";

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

function Logo({ light = false }: { light?: boolean }) {
  return (
    <a className="flex items-center transition-opacity hover:opacity-90" href="/#inicio" aria-label="Fundación Amazonía Productiva, inicio">
      <img
        src={getImageSrc(light ? logoBlancoImg : logoColorImg)}
        alt="Fundación Amazonía Productiva"
        className={
          light
            ? "h-[114px] sm:h-[130px] -my-4 w-auto object-contain"
            : "h-16 sm:h-[70px] w-auto object-contain"
        }
      />
    </a>
  );
}

type MapaNavPayload = {
  category: "proyectos" | "experiencias" | "empresas";
  projectId?: string;
};

function dispatchMapaNav(payload: MapaNavPayload) {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem("fap_pending_mapa_nav", JSON.stringify(payload));
  } catch {
    // ignore storage errors
  }
  window.dispatchEvent(new CustomEvent<MapaNavPayload>("fap:nav-mapa", { detail: payload }));
}

type ThemeCatKey = "conservacion" | "desarrollo" | "cultura";

const projectMenuTree: {
  key: ThemeCatKey;
  label: string;
  projects: { name: string; subtitle: string; href: string }[];
}[] = [
  {
    key: "conservacion",
    label: "Conservación, Ecosistemas y Turismo Sostenible",
    projects: [
      {
        name: "Adopta un Árbol + Proyecto Carbon Offset",
        subtitle: "Reforestación y compensación de huella",
        href: "/proyectos/raices-productivas",
      },
      {
        name: "Proyecto Loma Delgada",
        subtitle: "Reseña y enlace externo de donaciones",
        href: "/#contacto",
      },
      {
        name: "ABEJAS PURUNUMA",
        subtitle: "Adopta un apicultor",
        href: "/#contacto",
      },
    ],
  },
  {
    key: "desarrollo",
    label: "Desarrollo Social y Economía Popular",
    projects: [
      {
        name: "Apadrina un Niño + Proyecto Chaka Sucúa",
        subtitle: "Apoyo a sectores vulnerables y cadenas productivas",
        href: "/#contacto",
      },
    ],
  },
  {
    key: "cultura",
    label: "Identidad, Cultura y Comunidad",
    projects: [
      {
        name: "Proyectos Culturales",
        subtitle: "POESÍA GAONESA, libros que recaudan fondos",
        href: "/#contacto",
      },
    ],
  },
];

function ViscachaFloatButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const checkScroll = () => {
      const heroSection = document.querySelector("main > section");
      if (heroSection && heroSection.getBoundingClientRect().height >= window.innerHeight * 0.7) {
        const rect = heroSection.getBoundingClientRect();
        setVisible(rect.bottom <= window.innerHeight * 0.85);
      } else {
        setVisible(window.scrollY > 120);
      }
    };
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  return (
    <a
      href="https://wa.me/593991345174"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contactar por WhatsApp — Viscacha"
      title="Viscacha"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`fixed bottom-5 right-5 z-[70] inline-flex h-[72px] w-[72px] items-center justify-center rounded-full transition-all duration-300 hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B7D84B] sm:bottom-7 sm:right-7 sm:h-[88px] sm:w-[88px] ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <img
        src="/imagenes/logos/VISCACHA.png"
        alt=""
        className="h-full w-full object-contain drop-shadow-[0_10px_22px_rgba(20,43,31,0.35)]"
        draggable={false}
      />
    </a>
  );
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [proyectosOpen, setProyectosOpen] = useState(false);
  const [activeThemeMenu, setActiveThemeMenu] = useState<ThemeCatKey>("conservacion");
  const [voluntariadoOpen, setVoluntariadoOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const currentThemeNode =
    projectMenuTree.find((c) => c.key === activeThemeMenu) || projectMenuTree[0];

  return (
    <>
    <header
      className={`fixed top-0 inset-x-0 z-50 flex items-center justify-between px-6 sm:px-12 lg:px-16 text-white transition-all duration-300 ${
        isScrolled
          ? "bg-[#142b1f]/95 backdrop-blur-md shadow-lg py-4 border-b border-white/10"
          : "bg-transparent py-6"
      }`}
    >
      <Logo light={isScrolled} />

      <nav className={`fixed inset-0 bg-[#0c0e0b]/95 backdrop-blur-xl flex flex-col justify-center items-center gap-5 text-lg font-medium transition-all duration-300 md:static md:inset-auto md:bg-transparent md:backdrop-blur-none md:flex-row md:gap-6 md:text-sm lg:gap-8 overflow-y-auto md:overflow-visible py-16 md:py-0 ${menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto"}`}>
        <a
          href="/#nosotros"
          onClick={() => setMenuOpen(false)}
          className="hover:text-[#B7D84B] transition-colors whitespace-nowrap"
        >
          ¿Quiénes somos?
        </a>

        {/* PROYECTOS: Desplegable en cascada con Categorías -> Proyectos */}
        <div
          className="relative flex flex-col items-center md:block"
          onMouseEnter={() => setProyectosOpen(true)}
          onMouseLeave={() => setProyectosOpen(false)}
        >
          <button
            type="button"
            onClick={() => setProyectosOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 hover:text-[#B7D84B] transition-colors whitespace-nowrap cursor-pointer"
          >
            Proyectos
            <svg className="w-3.5 h-3.5 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>

          {/* Desktop: Mega-dropdown de 2 columnas (Categorías a la izquierda, Proyectos a la derecha) */}
          <div
            className={`hidden md:block absolute left-0 top-full pt-2 transition-all duration-200 ${
              proyectosOpen ? "opacity-100 pointer-events-auto translate-y-0" : "opacity-0 pointer-events-none -translate-y-1"
            }`}
          >
            <div className="w-[560px] rounded-2xl bg-[#142b1f]/98 backdrop-blur-md border border-white/15 shadow-2xl p-3 grid grid-cols-12 gap-3">
              <div className="col-span-6 border-r border-white/10 pr-2 space-y-1">
                <span className="px-3 py-1 block text-[10px] font-bold uppercase tracking-widest text-[#B7D84B]/80">
                  Categorías
                </span>
                {projectMenuTree.map((cat) => {
                  const active = cat.key === activeThemeMenu;
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onMouseEnter={() => setActiveThemeMenu(cat.key)}
                      onClick={() => setActiveThemeMenu(cat.key)}
                      className={`w-full text-left px-3 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        active ? "bg-white/10 text-[#B7D84B]" : "text-white/85 hover:bg-white/5 hover:text-white"
                      }`}
                    >
                      <span>{cat.label}</span>
                      <svg className="w-3.5 h-3.5 shrink-0 opacity-70" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M9 18l6-6-6-6" />
                      </svg>
                    </button>
                  );
                })}
              </div>

              <div className="col-span-6 pl-1 space-y-1">
                <span className="px-3 py-1 block text-[10px] font-bold uppercase tracking-widest text-neutral-400">
                  Proyectos
                </span>
                {currentThemeNode.projects.map((proj) => (
                  <a
                    key={proj.name}
                    href={proj.href}
                    onClick={() => setProyectosOpen(false)}
                    className="block px-3 py-2 rounded-lg hover:bg-white/5 transition-colors group"
                  >
                    <span className="block text-xs font-bold text-white group-hover:text-[#B7D84B] transition-colors">
                      {proj.name}
                    </span>
                    <span className="block text-[11px] text-neutral-400 leading-snug mt-0.5">
                      {proj.subtitle}
                    </span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Mobile: lista expandible */}
          {proyectosOpen && (
            <div className="md:hidden mt-2 w-72 rounded-xl bg-white/5 border border-white/10 p-3 space-y-3 text-left">
              {projectMenuTree.map((cat) => (
                <div key={cat.key} className="space-y-1">
                  <span className="block text-[11px] font-bold text-[#B7D84B]">{cat.label}</span>
                  <div className="pl-2 space-y-1 border-l border-white/15">
                    {cat.projects.map((proj) => (
                      <a
                        key={proj.name}
                        href={proj.href}
                        onClick={() => {
                          setMenuOpen(false);
                          setProyectosOpen(false);
                        }}
                        className="block text-xs text-white/90 hover:text-[#B7D84B] py-0.5"
                      >
                        {proj.name}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          className="relative flex flex-col items-center md:block"
          onMouseEnter={() => setVoluntariadoOpen(true)}
          onMouseLeave={() => setVoluntariadoOpen(false)}
        >
          <a
            href="/voluntariado"
            onClick={() => {
              setMenuOpen(false);
              setVoluntariadoOpen(false);
            }}
            className="inline-flex items-center gap-1 hover:text-[#B7D84B] transition-colors whitespace-nowrap"
          >
            Voluntariado
            <svg className="w-3.5 h-3.5 opacity-80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </a>

          {/* Submenú directo: San Antonio de las Aradas y Galápagos */}
          <div
            className={`md:absolute md:left-0 md:top-full md:pt-2 transition-all duration-200 ${
              voluntariadoOpen ? "md:opacity-100 md:pointer-events-auto md:translate-y-0" : "md:opacity-0 md:pointer-events-none md:-translate-y-1"
            } ${menuOpen ? "mt-2 flex flex-col items-center gap-2 text-sm text-neutral-300" : "hidden md:block"}`}
          >
            <div className="md:w-64 md:rounded-xl md:bg-[#142b1f]/95 md:backdrop-blur-md md:border md:border-white/15 md:shadow-xl md:py-2 flex flex-col">
              <a
                href="/voluntariado#lugares"
                onClick={() => {
                  setMenuOpen(false);
                  setVoluntariadoOpen(false);
                }}
                className="px-4 py-2 text-left text-xs sm:text-sm text-white/90 hover:text-[#B7D84B] md:hover:bg-white/5 transition-colors"
              >
                San Antonio de las Aradas
              </a>
              <a
                href="/voluntariado#lugares"
                onClick={() => {
                  setMenuOpen(false);
                  setVoluntariadoOpen(false);
                }}
                className="px-4 py-2 text-left text-xs sm:text-sm text-white/90 hover:text-[#B7D84B] md:hover:bg-white/5 transition-colors"
              >
                Islas Galápagos
              </a>
            </div>
          </div>
        </div>

        <a
          href="/#mapa"
          onClick={() => {
            setMenuOpen(false);
            dispatchMapaNav({ category: "empresas" });
          }}
          className="hover:text-[#B7D84B] transition-colors whitespace-nowrap"
        >
          Sostenibilidad y Empresas
        </a>

        <a
          href="/ecotienda-blog"
          onClick={() => setMenuOpen(false)}
          className="hover:text-[#B7D84B] transition-colors whitespace-nowrap"
        >
          Ecotienda &amp; Blog
        </a>

        <a
          href="/quiero-ayudar"
          onClick={() => setMenuOpen(false)}
          className={`px-5 py-2.5 rounded-full font-bold shadow-sm transition-all md:inline-flex items-center gap-2 whitespace-nowrap ${
            isScrolled
              ? "bg-[#F7F2E6] text-[#142b1f] hover:bg-white"
              : "bg-[#142b1f] text-white hover:bg-[#1e3d2d]"
          }`}
        >
          Quiero ayudar <ArrowUpRight className="w-4 h-4" />
        </a>
      </nav>

      <button
        onClick={() => setMenuOpen(!menuOpen)}
        className="md:hidden relative z-40 p-2 text-white hover:text-[#B7D84B] focus:outline-none"
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
      >
        <div className="w-6 h-5 flex flex-col justify-between">
          <span className={`h-0.5 w-full bg-current transform transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
          <span className={`h-0.5 w-full bg-current transition-opacity duration-300 ${menuOpen ? "opacity-0" : ""}`} />
          <span className={`h-0.5 w-full bg-current transform transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
        </div>
      </button>
    </header>
    <ViscachaFloatButton />
    </>
  );
}

export function SiteFooter() {
  return (
    <footer id="contacto" className="relative bg-[#142b1f] text-white pt-14 pb-12 mt-44 sm:mt-56">
      <div className="absolute bottom-full left-0 right-0 w-full overflow-hidden pointer-events-none z-10 translate-y-[calc(18%+50px)]">
        <div className="relative w-full">
          <img
            src={getImageSrc(mountainFooterImage)}
            alt=""
            className="w-[140%] -ml-[20%] sm:w-[128%] sm:-ml-[14%] max-w-none h-auto object-bottom select-none block"
          />
          {/* Solo fundido abajo hacia el verde del footer (sin velo arriba sobre el equipo) */}
          <div
            className="absolute inset-x-0 bottom-0 h-[42%] pointer-events-none"
            style={{
              background:
                "linear-gradient(to bottom, transparent 0%, rgba(20,43,31,0.35) 40%, #142b1f 100%)",
            }}
          />
        </div>
      </div>

      <div className="max-w-[1520px] mx-auto px-6 sm:px-10 lg:px-12 relative z-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 pb-14 border-b border-white/10">
          <div className="lg:col-span-4 space-y-4">
            <Logo light={true} />
            <p className="text-base text-neutral-300 leading-relaxed mt-2 max-w-sm">
              Súmate a nuestro boletín para recibir historias de territorio, convocatorias de voluntariado y avances de proyectos.
            </p>
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2 max-w-md pt-2">
              <input
                type="email"
                placeholder="Tu correo electrónico..."
                className="w-full bg-white/10 border border-white/20 text-white placeholder-neutral-400 px-4 py-2.5 rounded-xl text-base focus:outline-none focus:border-[#B7D84B]"
                required
              />
              <button
                type="submit"
                className="bg-[#B7D84B] hover:bg-[#b5e642] text-[#0c0e0b] font-bold px-5 py-2.5 rounded-xl text-base transition-colors shrink-0"
              >
                Suscribirme
              </button>
            </form>
          </div>

          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#B7D84B]">Contacto Oficial</h4>
            <p className="text-base text-neutral-300">
              <strong className="block text-white font-semibold">Dirección:</strong>
              Mariscal Foch E4-261 y Av. Río Amazonas, Quito - Ecuador.
            </p>
            <p className="text-base text-neutral-300">
              <strong className="block text-white font-semibold">Teléfono / WhatsApp:</strong>
              <a href="https://wa.me/593991345174" target="_blank" rel="noopener noreferrer" className="hover:text-[#B7D84B] transition-colors">
                +593 99 134 5174
              </a>
            </p>
            <p className="text-base text-neutral-300">
              <strong className="block text-white font-semibold">Correo Electrónico:</strong>
              <a href="mailto:support@fapecuador.org" className="hover:text-[#B7D84B] transition-colors">
                support@fapecuador.org
              </a>
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#B7D84B]">Enlaces Legales &amp; Redes</h4>
            <ul className="space-y-2 text-base text-neutral-300">
              <li><a href="/#inicio" className="hover:text-[#B7D84B] transition-colors">Inicio</a></li>
              <li><a href="/#nosotros" className="hover:text-[#B7D84B] transition-colors">¿Quiénes somos?</a></li>
              <li><a href="/#mapa" className="hover:text-[#B7D84B] transition-colors">Proyectos y Mapa</a></li>
              <li><a href="/quiero-ayudar#politicas" className="hover:text-[#B7D84B] transition-colors">Política de Privacidad</a></li>
            </ul>
            <div className="flex items-center gap-5 pt-3">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                title="Instagram"
                className="text-neutral-300 hover:text-[#B7D84B] transition-colors"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                title="Facebook"
                className="text-neutral-300 hover:text-[#B7D84B] transition-colors"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                className="text-neutral-300 hover:text-[#B7D84B] transition-colors"
              >
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                  <rect width="4" height="12" x="2" y="9" />
                  <circle cx="4" cy="4" r="2" />
                </svg>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 flex items-center justify-start lg:-ml-10">
            <div className="flex flex-col items-center gap-0">
              <div className="flex items-center justify-center">
                <img
                  src="/imagenes/logos/CAF%20international-clear-bw-light.png"
                  alt="Validated Organization CAF International"
                  className="h-32 sm:h-36 -mr-4 sm:-mr-5 w-auto object-contain brightness-[1.35] contrast-110"
                />
                <img
                  src="/imagenes/logos/MAECENATA-clear-bw-light.png"
                  alt="Maecenata Stiftung"
                  className="h-32 sm:h-36 -ml-4 sm:-ml-5 w-auto object-contain brightness-[1.35] contrast-110"
                />
              </div>
              <img
                src="/imagenes/logos/PV1-clear.png"
                alt="Premios Verdes"
                className="h-48 sm:h-64 -mt-14 sm:-mt-16 w-auto object-contain"
              />
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-sm text-neutral-400 gap-4">
          <p>© 2026 Fundación Amazonía Productiva. Todos los derechos reservados.</p>
          <p>Ecuador ONG</p>
        </div>
      </div>
    </footer>
  );
}
