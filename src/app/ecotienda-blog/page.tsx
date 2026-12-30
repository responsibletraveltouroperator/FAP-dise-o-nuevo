"use client";

import { useState } from "react";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

type ProductCategory = "todos" | "alimentos" | "artesania" | "impacto";

interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, "todos">;
  categoryLabel: string;
  origin: string;
  price: number;
  unit: string;
  description: string;
  img: string;
}

interface BlogPost {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  content: string[];
  img: string;
  author: string;
}

const products: Product[] = [
  {
    id: "cafe-aradas",
    name: "Café de Altura Las Aradas",
    category: "alimentos",
    categoryLabel: "Alimentos de Territorio",
    origin: "San Antonio de las Aradas, Loja",
    price: 12,
    unit: "250 g · Tueste medio",
    description:
      "Cultivado bajo sombra en sistemas agroforestales por familias productoras aliadas a la conservación del bosque montano.",
    img: "/imagenes/Acciones%20FAP/IMG_1083.webp",
  },
  {
    id: "cacao-amazonico",
    name: "Tableta de Cacao Fino de Aroma 75%",
    category: "alimentos",
    categoryLabel: "Alimentos de Territorio",
    origin: "Napo, Amazonía ecuatoriana",
    price: 8,
    unit: "80 g · Origen único",
    description:
      "Cacao orgánico cosechado en chakras amazónicas libres de deforestación, procesado artesanalmente en pequeños lotes.",
    img: "/imagenes/Acciones%20FAP/IMG_1158.webp",
  },
  {
    id: "kit-arbol",
    name: "Certificado Adopta un Árbol Nativo",
    category: "impacto",
    categoryLabel: "Impacto Directo",
    origin: "Sierra Sur y Amazonía",
    price: 25,
    unit: "Siembra + 5 años de cuidado",
    description:
      "Incluye georreferenciación de tu árbol nativo, seguimiento técnico por cinco años y certificado digital personalizado.",
    img: "/imagenes/Acciones%20FAP/IMG_4030.webp",
  },
  {
    id: "tote-fap",
    name: "Bolso de Algodón Orgánico FAP",
    category: "artesania",
    categoryLabel: "Diseño Sostenible",
    origin: "Producción local Ecuador",
    price: 18,
    unit: "Lona 100% algodón crudo",
    description:
      "Bolso reutilizable estampado con tintas ecológicas; cada unidad financia plántulas nativas en nuestros viveros comunitarios.",
    img: "/imagenes/Acciones%20FAP/IMG_3351.webp",
  },
  {
    id: "miel-bosque",
    name: "Miel Multifloral de Bosque Nativo",
    category: "alimentos",
    categoryLabel: "Alimentos de Territorio",
    origin: "Corredores de conservación",
    price: 14,
    unit: "350 g · Cosecha estacional",
    description:
      "Miel pura producida junto a áreas restauradas que protegen polinizadores locales y flora nativa.",
    img: "/imagenes/Acciones%20FAP/IMG_6317.webp",
  },
  {
    id: "termo-campo",
    name: "Botella Térmica de Campo FAP",
    category: "artesania",
    categoryLabel: "Diseño Sostenible",
    origin: "Edición Territorios Vivos",
    price: 28,
    unit: "Acero inoxidable · 600 ml",
    description:
      "Diseñada para jornadas de voluntariado y salidas de campo, reduciendo plásticos de un solo uso en territorio.",
    img: "/imagenes/Acciones%20FAP/IMG_4102.webp",
  },
];

const blogPosts: BlogPost[] = [
  {
    id: "viveros-comunitarios-2026",
    category: "Conservación",
    date: "Diciembre 2026",
    readTime: "4 min lectura",
    title: "Cómo los viveros comunitarios sostienen la restauración a cinco años",
    excerpt:
      "Plantar un árbol es apenas el primer día. En campo, el verdadero desafío está en el cuidado de suelos, la limpieza de malezas y el acompañamiento local.",
    content: [
      "Cuando hablamos de reforestación, la conversación suele centrarse en el número de árboles sembrados en una jornada. Sin embargo, en la Amazonía y la Sierra Sur del Ecuador sabemos que una plántula joven necesita acompañamiento constante durante sus primeros años para sobrevivir y integrarse al ecosistema.",
      "Por eso, el trabajo junto a viveros comunitarios locales es el corazón de nuestra estrategia: cada especie nativa se germina a partir de semillas recolectadas en el propio territorio, adaptadas al clima, la altitud y la humedad de su cuenca.",
      "Durante cinco años realizamos monitoreo técnico, resiembra cuando hace falta y limpieza selectiva junto a las familias propietarias de las fincas, asegurando que la restauración genere beneficios ecológicos y económicos duraderos.",
    ],
    img: "/imagenes/Acciones%20FAP/20230824_102414.webp",
    author: "Equipo Técnico FAP",
  },
  {
    id: "voluntariado-las-aradas",
    category: "Voluntariado",
    date: "Noviembre 2026",
    readTime: "5 min lectura",
    title: "Aprender junto a la comunidad: crónicas desde San Antonio de las Aradas",
    excerpt:
      "Voluntarios internacionales y habitantes locales comparten viveros, escuelas y cosechas de café en una experiencia de intercambio real.",
    content: [
      "En San Antonio de las Aradas, cada semana de voluntariado combina trabajo práctico en viveros agroforestales con talleres de educación ambiental en escuelas rurales.",
      "Más allá de las cifras de árboles plantados, lo que transforma a quienes visitan el territorio es la convivencia diaria: compartir mesa con las familias, recorrer los senderos de montaña con los forestales locales y entender cómo la conservación se entrelaza con la vida del pueblo.",
    ],
    img: "/imagenes/Acciones%20FAP/IMG_1083.webp",
    author: "Comunicación FAP",
  },
  {
    id: "turismo-regenerativo-empresas",
    category: "Sostenibilidad",
    date: "Octubre 2026",
    readTime: "3 min lectura",
    title: "De la huella de carbono a la acción territorial medible",
    excerpt:
      "Cada vez más organizaciones buscan compensar sus emisiones con proyectos trazables que fortalezcan economías locales en Ecuador.",
    content: [
      "Las alianzas empresariales con propósito requieren transparencia desde el primer día: saber dónde se siembra, qué especies nativas se priorizan y qué familias participan en el cuidado.",
      "A través de nuestras soluciones para empresas, conectamos la medición y compensación de huella con hectáreas activas de restauración, generando reportes verificables y un vínculo real con la conservación del país.",
    ],
    img: "/imagenes/Acciones%20FAP/IMG_1158.webp",
    author: "Área de Sostenibilidad FAP",
  },
  {
    id: "galapagos-scalesia",
    category: "Región Insular",
    date: "Septiembre 2026",
    readTime: "4 min lectura",
    title: "Restaurar el bosque de Scalesia frente a especies invasoras en Santa Cruz",
    excerpt:
      "El control manual y constante de flora introducida abre espacio para que las especies endémicas vuelvan a prosperar.",
    content: [
      "En las islas Galápagos, proteger el bosque nativo exige tanto retirar especies invasoras como sembrar y cuidar ejemplares jóvenes de Scalesia en zonas prioritarias.",
      "Cada jornada en campo suma manos locales y voluntarios comprometidos con preservar la biodiversidad única del archipiélago.",
    ],
    img: "/imagenes/Acciones%20FAP/IMG_6317.webp",
    author: "Equipo de Campo FAP",
  },
];

export default function EcotiendaBlogPage() {
  const [activeView, setActiveView] = useState<"tienda" | "blog">("tienda");
  const [productFilter, setProductFilter] = useState<ProductCategory>("todos");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const visibleProducts =
    productFilter === "todos"
      ? products
      : products.filter((p) => p.category === productFilter);

  const addToCart = (id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  };

  const removeFromCart = (id: string) => {
    setCart((prev) => {
      const next = { ...prev };
      if ((next[id] ?? 0) <= 1) {
        delete next[id];
      } else {
        next[id] -= 1;
      }
      return next;
    });
  };

  const cartItems = products
    .filter((p) => (cart[p.id] ?? 0) > 0)
    .map((p) => ({ ...p, qty: cart[p.id] }));

  const cartTotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);

  const whatsappSummary = encodeURIComponent(
    `Hola FAP, me gustaría consultar por estos productos de la Ecotienda:\n${cartItems
      .map((i) => `- ${i.qty}x ${i.name} ($${i.price})`)
      .join("\n")}\nTotal estimado: $${cartTotal} USD`
  );

  const [featuredPost, ...otherPosts] = blogPosts;

  return (
    <main className="min-h-screen bg-[#F7F2E6] text-[#142b1f] font-sans selection:bg-[#B7D84B]/40 selection:text-[#142b1f]">
      <SiteHeader />

      {/* 1. HERO / PORTADA */}
      <section className="relative min-h-[82vh] flex items-end px-6 sm:px-12 lg:px-16 pt-28 pb-12 sm:pb-16 bg-[#0c0e0b] text-white overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/imagenes/Acciones%20FAP/IMG_1158.webp"
            alt="Ecotienda y Blog Fundación Amazonía Productiva"
            className="w-full h-full object-cover object-center opacity-70"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(12,14,11,0.45) 0%, rgba(12,14,11,0.25) 45%, rgba(12,14,11,0.85) 100%)",
            }}
          />
        </div>

        <div className="relative z-10 max-w-4xl space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.18em] uppercase text-[#B7D84B]">
            <span className="w-2 h-2 rounded-full bg-[#B7D84B]" />
            Territorios Vivos · Comercio Justo e Historias
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06]">
            Ecotienda &amp; Blog
          </h1>
          <p className="text-base sm:text-lg text-neutral-200 max-w-2xl leading-relaxed">
            Productos con origen trazable que financian la restauración de bosques nativos y crónicas desde nuestras fincas, viveros y comunidades.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {(
              [
                { id: "tienda", label: "Explorar Ecotienda" },
                { id: "blog", label: "Leer el Blog" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveView(tab.id);
                  document
                    .getElementById("contenido-ecotienda-blog")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
                className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all cursor-pointer ${
                  activeView === tab.id
                    ? "bg-[#B7D84B] text-[#142b1f]"
                    : "bg-white/15 text-white hover:bg-white/25 backdrop-blur-xs"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* PESTAÑAS SUPERIORES GRANDES (ECOTIENDA | BLOG) */}
      <div
        id="contenido-ecotienda-blog"
        className="border-b border-[#142b1f]/15 bg-[#F7F2E6]/95 backdrop-blur-xs sticky top-[68px] z-20"
      >
        <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 py-5 sm:py-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-baseline gap-8 sm:gap-12">
            <button
              type="button"
              onClick={() => setActiveView("tienda")}
              className={`pb-2 border-b-[3px] text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight transition-all duration-300 cursor-pointer ${
                activeView === "tienda"
                  ? "border-[#142b1f] text-[#142b1f] opacity-100"
                  : "border-transparent text-[#142b1f]/25 hover:text-[#142b1f]/55"
              }`}
            >
              Ecotienda
            </button>
            <button
              type="button"
              onClick={() => setActiveView("blog")}
              className={`pb-2 border-b-[3px] text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight transition-all duration-300 cursor-pointer ${
                activeView === "blog"
                  ? "border-[#142b1f] text-[#142b1f] opacity-100"
                  : "border-transparent text-[#142b1f]/25 hover:text-[#142b1f]/55"
              }`}
            >
              Blog
            </button>
          </div>

          {cartCount > 0 && (
            <a
              href={`https://wa.me/593991345174?text=${whatsappSummary}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#142b1f] text-white text-xs sm:text-sm font-bold hover:bg-[#1e3d2d] transition-colors"
            >
              <span>
                Bolsa ({cartCount}) · ${cartTotal} USD
              </span>
              <span className="text-[#B7D84B]">Consultar por WhatsApp →</span>
            </a>
          )}
        </div>
      </div>

      {/* 2. SECCIÓN ECOTIENDA */}
      {activeView === "tienda" && (
        <section
          key="section-tienda"
          id="tienda"
          className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 py-16 sm:py-20 animate-radial-reveal"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#142b1f]/12">
            <div className="space-y-2.5 max-w-2xl">
              <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#2E6B3F]">
                <span className="w-2 h-2 rounded-full bg-[#2E6B3F]" />
                Ecotienda FAP
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#142b1f]">
                Productos con propósito territorial
              </h2>
              <p className="text-base text-[#142b1f]/75 leading-relaxed">
                Cada compra apoya directamente a comunidades productoras y contribuye al mantenimiento de nuestros viveros y parcelas de reforestación.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "todos", label: "Todos" },
                  { id: "alimentos", label: "Café & Cacao" },
                  { id: "artesania", label: "Diseño Sostenible" },
                  { id: "impacto", label: "Reforestación" },
                ] as const
              ).map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setProductFilter(filter.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    productFilter === filter.id
                      ? "bg-[#142b1f] text-white border-[#142b1f]"
                      : "bg-transparent text-[#142b1f]/75 border-[#142b1f]/25 hover:border-[#142b1f]"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 pt-10">
            {visibleProducts.map((product) => {
              const qty = cart[product.id] ?? 0;
              return (
                <article key={product.id} className="group flex flex-col">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#ebe4d5] border border-[#142b1f]/12">
                    <img
                      src={product.img}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-[#F7F2E6]/95 text-[#142b1f] text-[11px] font-bold tracking-wide">
                      {product.categoryLabel}
                    </span>
                  </div>

                  <div className="pt-4 flex-1 flex flex-col justify-between space-y-3">
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-lg font-bold text-[#142b1f] leading-snug">
                          {product.name}
                        </h3>
                        <span className="text-lg font-extrabold text-[#2E6B3F] shrink-0">
                          ${product.price}
                        </span>
                      </div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#142b1f]/55">
                        {product.origin} · {product.unit}
                      </p>
                      <p className="text-sm text-[#142b1f]/80 leading-relaxed pt-1">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-2 flex items-center justify-between gap-3">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => addToCart(product.id)}
                          className="w-full py-2.5 px-4 rounded-xl border border-[#142b1f] text-[#142b1f] text-sm font-bold hover:bg-[#142b1f] hover:text-white transition-colors cursor-pointer"
                        >
                          Agregar a consulta
                        </button>
                      ) : (
                        <div className="w-full flex items-center justify-between rounded-xl bg-[#142b1f] text-white px-3 py-2">
                          <button
                            type="button"
                            onClick={() => removeFromCart(product.id)}
                            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
                            aria-label={`Quitar ${product.name}`}
                          >
                            −
                          </button>
                          <span className="text-sm font-bold">
                            {qty} en bolsa (${qty * product.price})
                          </span>
                          <button
                            type="button"
                            onClick={() => addToCart(product.id)}
                            className="w-8 h-8 rounded-lg bg-white/15 hover:bg-white/25 font-bold cursor-pointer"
                            aria-label={`Agregar otro ${product.name}`}
                          >
                            +
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. SECCIÓN BLOG */}
      {activeView === "blog" && (
        <section
          key="section-blog"
          id="blog"
          className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 py-16 sm:py-20 animate-radial-reveal"
        >
          <div className="space-y-2.5 max-w-2xl pb-10 border-b border-[#142b1f]/12">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#D99B26]">
              <span className="w-2 h-2 rounded-full bg-[#D99B26]" />
              Blog &amp; Crónicas
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#142b1f]">
              Historias desde el territorio
            </h2>
            <p className="text-base text-[#142b1f]/75 leading-relaxed">
              Relatos de campo, aprendizajes técnicos en restauración forestal y voces de quienes construyen territorios vivos.
            </p>
          </div>

          {/* Artículo destacado */}
          <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-10 border-b border-[#142b1f]/12">
            <div className="lg:col-span-7 overflow-hidden rounded-2xl aspect-[16/10] bg-[#ebe4d5] border border-[#142b1f]/12">
              <img
                src={featuredPost.img}
                alt={featuredPost.title}
                className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-wider text-[#2E6B3F]">
                <span>{featuredPost.category}</span>
                <span>·</span>
                <span className="text-[#142b1f]/55">{featuredPost.date}</span>
                <span>·</span>
                <span className="text-[#142b1f]/55">{featuredPost.readTime}</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#142b1f] leading-tight">
                {featuredPost.title}
              </h3>
              <p className="text-base text-[#142b1f]/80 leading-relaxed">
                {featuredPost.excerpt}
              </p>
              <button
                type="button"
                onClick={() => setSelectedPost(featuredPost)}
                className="inline-flex items-center gap-2 text-sm font-bold text-[#142b1f] border-b-2 border-[#142b1f] pb-0.5 hover:text-[#2E6B3F] hover:border-[#2E6B3F] transition-colors cursor-pointer"
              >
                Leer artículo completo →
              </button>
            </div>
          </article>

          {/* Artículos recientes */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-10">
            {otherPosts.map((post) => (
              <article key={post.id} className="group flex flex-col justify-between space-y-4">
                <div className="space-y-3.5">
                  <div className="overflow-hidden rounded-2xl aspect-[16/10] bg-[#ebe4d5] border border-[#142b1f]/12">
                    <img
                      src={post.img}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#2E6B3F]">
                    <span>{post.category}</span>
                    <span className="text-[#142b1f]/40">·</span>
                    <span className="text-[#142b1f]/55">{post.readTime}</span>
                  </div>
                  <h4 className="text-xl font-bold text-[#142b1f] leading-snug group-hover:text-[#2E6B3F] transition-colors">
                    {post.title}
                  </h4>
                  <p className="text-sm text-[#142b1f]/75 leading-relaxed">
                    {post.excerpt}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setSelectedPost(post)}
                    className="text-xs font-bold uppercase tracking-wider text-[#142b1f] hover:text-[#2E6B3F] transition-colors cursor-pointer"
                  >
                    Leer más →
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* MODAL DE LECTURA DE ARTÍCULO */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#F7F2E6] text-[#142b1f] rounded-2xl border border-[#142b1f]/20 p-6 sm:p-8 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <span className="text-xs font-bold uppercase tracking-widest text-[#2E6B3F]">
                {selectedPost.category} · {selectedPost.date}
              </span>
              <button
                type="button"
                onClick={() => setSelectedPost(null)}
                className="px-3 py-1 rounded-full border border-[#142b1f]/25 text-xs font-bold hover:bg-[#142b1f] hover:text-white transition-colors cursor-pointer"
              >
                Cerrar ✕
              </button>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {selectedPost.title}
            </h3>

            <div className="overflow-hidden rounded-xl aspect-[16/9]">
              <img
                src={selectedPost.img}
                alt={selectedPost.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-4 text-base text-[#142b1f]/85 leading-relaxed">
              {selectedPost.content.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>

            <div className="pt-4 border-t border-[#142b1f]/15 flex items-center justify-between text-xs text-[#142b1f]/60">
              <span>Por {selectedPost.author}</span>
              <Link
                href="/quiero-ayudar"
                className="font-bold text-[#2E6B3F] hover:underline"
              >
                Apoyar estos proyectos →
              </Link>
            </div>
          </div>
        </div>
      )}

      <SiteFooter />
    </main>
  );
}
