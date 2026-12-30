"use client";

import { FormEvent, useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function QuieroAyudarPage() {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [paisCodigo, setPaisCodigo] = useState("+593");
  const [numero, setNumero] = useState("");
  const [comentario, setComentario] = useState("");
  const [aceptaLegal, setAceptaLegal] = useState(false);

  const [pinnedLegal, setPinnedLegal] = useState<"politicas" | "terminos" | null>(null);
  const [hoveredLegal, setHoveredLegal] = useState<"politicas" | "terminos" | null>(null);
  const activeLegal = pinnedLegal ?? hoveredLegal;
  const [enviado, setEnviado] = useState(false);

  const paisesCodigo = [
    { code: "+593", label: "EC +593" },
    { code: "+57", label: "CO +57" },
    { code: "+51", label: "PE +51" },
    { code: "+56", label: "CL +56" },
    { code: "+54", label: "AR +54" },
    { code: "+52", label: "MX +52" },
    { code: "+34", label: "ES +34" },
    { code: "+1", label: "US/CA +1" },
    { code: "+49", label: "DE +49" },
    { code: "+33", label: "FR +33" },
  ] as const;

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const telefono = `${paisCodigo} ${numero}`.trim();
    const subject = encodeURIComponent(`Quiero ayudar — ${nombre}`);
    const body = encodeURIComponent(
      `Nombre: ${nombre}\nCorreo: ${correo}\nNúmero: ${telefono}\n\nComentario:\n${comentario || "Sin comentario adicional."}`
    );
    window.location.href = `mailto:support@fapecuador.org?subject=${subject}&body=${body}`;
    setEnviado(true);
  };

  const fieldClass =
    "w-full bg-[#F7F2E6]/50 border border-[#142b1f]/15 rounded-none px-4 py-3 text-sm text-[#0c0e0b] placeholder-[#6c7870] focus:outline-none focus:border-[#142b1f]/40 focus:bg-white transition-colors";

  return (
    <div className="min-h-screen bg-[#F7F2E6] text-[#0c0e0b] font-sans selection:bg-[#B7D84B] selection:text-[#0c0e0b]">
      <SiteHeader />

      <main className="pt-32 pb-16 px-6 sm:px-10 lg:px-12">
        <div className="max-w-6xl mx-auto">
          {/* Encabezado de sección */}
          <div className="mb-10 border-l-4 border-[#142b1f] pl-5">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#55635a] mb-2">
              Fundación Amazonía Productiva
            </p>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142b1f] leading-[1.1]">
              Quiero ayudar
            </h1>
          </div>

          {/* Formulario rectangular con estética editorial del sitio */}
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#142b1f]/10 rounded-2xl p-6 sm:p-10 shadow-none space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Izquierda: nombre, número y correo */}
              <div className="lg:col-span-4 flex flex-col gap-5">
                <div>
                  <label
                    htmlFor="nombre"
                    className="block text-xs font-bold uppercase tracking-wider text-[#142b1f] mb-2"
                  >
                    Nombre
                  </label>
                  <input
                    id="nombre"
                    name="nombre"
                    type="text"
                    required
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    placeholder="Tu nombre completo"
                    className={fieldClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="numero"
                    className="block text-xs font-bold uppercase tracking-wider text-[#142b1f] mb-2"
                  >
                    Número
                  </label>
                  <div className="flex gap-0 border border-[#142b1f]/15 focus-within:border-[#142b1f]/40 bg-[#F7F2E6]/50 transition-colors">
                    <select
                      id="paisCodigo"
                      name="paisCodigo"
                      value={paisCodigo}
                      onChange={(e) => setPaisCodigo(e.target.value)}
                      aria-label="Código de país"
                      className="shrink-0 bg-transparent border-0 border-r border-[#142b1f]/15 px-2.5 py-3 text-sm font-semibold text-[#142b1f] focus:outline-none cursor-pointer"
                    >
                      {paisesCodigo.map((p) => (
                        <option key={p.code} value={p.code}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <input
                      id="numero"
                      name="numero"
                      type="tel"
                      required
                      value={numero}
                      onChange={(e) => setNumero(e.target.value)}
                      placeholder="99 000 0000"
                      className="w-full min-w-0 bg-transparent border-0 px-3 py-3 text-sm text-[#0c0e0b] placeholder-[#6c7870] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="correo"
                    className="block text-xs font-bold uppercase tracking-wider text-[#142b1f] mb-2"
                  >
                    Correo
                  </label>
                  <input
                    id="correo"
                    name="correo"
                    type="email"
                    required
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    placeholder="tucorreo@ejemplo.com"
                    className={fieldClass}
                  />
                </div>
              </div>

              {/* Derecha: comentario más ancho */}
              <div className="lg:col-span-8 flex flex-col min-h-0">
                <label
                  htmlFor="comentario"
                  className="block text-xs font-bold uppercase tracking-wider text-[#142b1f] mb-2"
                >
                  Comentario
                </label>
                <textarea
                  id="comentario"
                  name="comentario"
                  rows={8}
                  value={comentario}
                  onChange={(e) => setComentario(e.target.value)}
                  placeholder="Cuéntanos cómo deseas apoyar o qué proyecto te interesa..."
                  className={`${fieldClass} resize-y flex-1 min-h-[180px] lg:min-h-full`}
                />
              </div>
            </div>

            <label className="flex items-start gap-3 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                required
                checked={aceptaLegal}
                onChange={(e) => setAceptaLegal(e.target.checked)}
                className="mt-0.5 w-4 h-4 accent-[#142b1f] rounded-none border border-[#142b1f]/40"
              />
              <span className="text-xs sm:text-sm text-[#3b473f] leading-snug">
                He leído y acepto la Política de Privacidad y los Términos y Condiciones.
              </span>
            </label>

            {enviado && (
              <div className="border border-[#142b1f]/20 bg-[#B7D84B]/20 px-4 py-3 text-sm text-[#142b1f] font-medium rounded-none">
                Se preparó tu mensaje para enviar a nuestro equipo. Si tu cliente de correo no se abrió automáticamente, escríbenos a{" "}
                <a href="mailto:support@fapecuador.org" className="underline font-bold">
                  support@fapecuador.org
                </a>
                .
              </div>
            )}

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-4">
              <a href="/" className="text-sm font-semibold text-[#142b1f] hover:underline">
                ← Volver al inicio
              </a>
              <button
                type="submit"
                className="bg-[#142b1f] hover:bg-[#1e3d2d] text-white font-bold px-8 py-3.5 text-sm tracking-wide transition-colors rounded-none cursor-pointer"
              >
                Enviar solicitud
              </button>
            </div>
          </form>

          {/* Política / Términos debajo del formulario: hover abre/cierra y clic fija (toggle) a todo el ancho */}
          <div
            id="politicas"
            className="mt-6"
            onMouseLeave={() => setHoveredLegal(null)}
          >
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
              <button
                type="button"
                onMouseEnter={() => setHoveredLegal("politicas")}
                onClick={() => {
                  if (pinnedLegal === "politicas") {
                    setPinnedLegal(null);
                    setHoveredLegal(null);
                  } else {
                    setPinnedLegal("politicas");
                  }
                }}
                aria-expanded={activeLegal === "politicas"}
                className={`inline-flex items-center gap-1.5 text-sm font-bold text-[#142b1f] border-b pb-0.5 transition-colors cursor-pointer ${
                  activeLegal === "politicas"
                    ? "border-[#142b1f]"
                    : "border-[#142b1f]/35 hover:border-[#142b1f]"
                }`}
              >
                <span>Política de Privacidad</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeLegal === "politicas" ? "rotate-180" : ""
                  }`}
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

              <span className="text-[#142b1f]/35 text-sm font-bold" aria-hidden>
                ·
              </span>

              <button
                type="button"
                onMouseEnter={() => setHoveredLegal("terminos")}
                onClick={() => {
                  if (pinnedLegal === "terminos") {
                    setPinnedLegal(null);
                    setHoveredLegal(null);
                  } else {
                    setPinnedLegal("terminos");
                  }
                }}
                aria-expanded={activeLegal === "terminos"}
                className={`inline-flex items-center gap-1.5 text-sm font-bold text-[#142b1f] border-b pb-0.5 transition-colors cursor-pointer ${
                  activeLegal === "terminos"
                    ? "border-[#142b1f]"
                    : "border-[#142b1f]/35 hover:border-[#142b1f]"
                }`}
              >
                <span>Términos y Condiciones</span>
                <svg
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    activeLegal === "terminos" ? "rotate-180" : ""
                  }`}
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
            </div>

            <div
              className={`w-full overflow-hidden transition-all duration-300 ease-out ${
                activeLegal !== null
                  ? "max-h-[2400px] opacity-100 mt-4"
                  : "max-h-0 opacity-0 mt-0 pointer-events-none"
              }`}
            >
              {activeLegal === "politicas" && (
                <div className="border-t border-[#142b1f]/15 pt-4 text-xs sm:text-sm text-[#3b473f] leading-relaxed space-y-2.5 text-left">
                  <p className="font-bold text-[#142b1f]">
                    Fundación Amazonía Productiva · Organización sin fines de lucro
                  </p>
                  <p>
                    Esta Política de Privacidad establece los términos en los que Fundación Amazonía Productiva (en adelante, FAP) utiliza y protege la información que proporcionan sus usuarios cuando utilizan su sitio web. Esta organización está comprometida con la seguridad de los datos de sus usuarios.
                  </p>
                  <p className="font-bold text-[#142b1f]">Información recopilada</p>
                  <p>
                    Nuestro sitio web recopila información personal como nombre, correo electrónico y nacionalidad a través de un formulario o consulta que realice. Se utilizan cookies de navegación con fin de analizar el contenido, bajo la Ley Orgánica de Protección de Datos Personales.
                  </p>
                  <p className="font-bold text-[#142b1f]">Uso de la información</p>
                  <p>
                    El sitio web utiliza la información recopilada para proporcionar el mejor servicio posible, en particular para mantener un registro de usuarios, pedidos y mejorar nuestro contenido y servicios que sea siempre de relevancia para nuestros usuarios.
                  </p>
                  <p className="font-bold text-[#142b1f]">Enlaces a terceros</p>
                  <p>
                    Con el fin de enriquecer el contenido, nuestro sitio web incorpora enlaces a otros sitios que pueden ser de su interés. Cabe mencionar que estos sitios fuera de nuestro dominio web manejan su propia política de privacidad, términos y condiciones, por lo que se recomienda comprobar esta información. FAP nunca integrará enlaces que pongan en riesgo la información y experiencia de nuestros usuarios.
                  </p>
                  <p className="font-bold text-[#142b1f]">Control de su información personal</p>
                  <p>
                    En cualquier momento el usuario puede restringir la recopilación o uso de información personal que se proporciona a nuestro sitio web. Esta información personal no se venderá, ni se utilizará con fines comerciales, será usada en relación con sus consultas y proporcionarle suficientes referencias sobre un determinado servicio. FAP se reserva el derecho de cambiar los términos de esta Política de Privacidad en cualquier momento.
                  </p>
                  <p className="font-bold text-[#142b1f]">Calidad y propósito</p>
                  <p>
                    Al llenar un formulario el usuario declara que la información y datos proporcionados son precisos y verdaderos. En caso de que la información de contacto o datos de relevancia del usuario cambien, es responsabilidad del usuario comunicarlo con FAP, con el fin de evitar errores de información.
                  </p>
                  <p>
                    El uso de sus datos es para informar sobre consultas, solicitudes, actividades, productos, noticias y/o servicios por correo electrónico, fax, whatsapp, Skype, teléfono proporcionado, sms, mms, así como, anuncios comerciales o publicitarios, a través de cualquier otro medio electrónico o físico que permita interacción. Estas interacciones siempre están relacionadas con nuestros productos, servicios, noticias o promociones.
                  </p>
                  <p>
                    Con el fin de satisfacer sus solicitudes, comentarios, consultas o cualquier tipo de solicitud que realice el usuario, a través de cualquiera de los formularios de contacto que ponemos a disposición de nuestros usuarios. Así como con aquellos productos o servicios que consideremos de interés y sean ofrecidos por colaboradores, empresas o “socios” con quienes mantenemos acuerdos de promoción o colaboración personal. En ese caso, garantizamos que estos terceros nunca tendrán acceso a sus datos personales.
                  </p>
                  <p className="font-bold text-[#142b1f]">Acceso a datos en nombre de terceros</p>
                  <p>
                    FAP puede recurrir a terceros para que realicen funciones en su nombre en relación con los fines para los cuales se recopilan sus datos, como el análisis de la información proporcionada, el alojamiento de sitios web o actividades similares, también para que accedan a información personal necesaria para el tratamiento de dichos datos. Si bien estos terceros no pueden utilizar esta información para ningún otro fin, aseguramos que se cumpla la normativa aplicable en materia de protección de datos personales.
                  </p>
                  <p className="font-bold text-[#142b1f]">Google Analytics</p>
                  <p>
                    Google Analytics es un servicio de análisis web ofertado por Google, Inc. Utiliza cookies, que son archivos de texto ubicados en los navegadores, para ayudar al sitio web a analizar el uso que hacen sus usuarios. Google transmitirá y archivará directamente la información generada por la cookie sobre su uso en el sitio web (incluida su dirección IP), la cual se utilizará en nuestro nombre para realizar un seguimiento, compilar informes sobre la actividad y proporcionar otros servicios.
                  </p>
                  <p>
                    Google no asociará su dirección IP con ningún otro dato en poder de la misma empresa. Puede rechazar el procesamiento de datos o información, negando el uso de cookies, en la configuración de su navegador, sin embargo, debe saber que, si lo hace, es posible que no pueda utilizar las funciones completas ni correctamente en este sitio web.
                  </p>
                  <p>
                    Al utilizar este sitio web, usted acepta el procesamiento de datos por parte de Google, de la manera y para los fines indicados. Los usuarios pueden acceder a la política de privacidad de la red de contenido en{" "}
                    <a
                      href="https://www.google.com/intl/es/policies/privacy/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline font-semibold text-[#142b1f]"
                    >
                      https://www.google.com/intl/es/policies/privacy/
                    </a>
                    .
                  </p>
                  <p className="font-bold text-[#142b1f]">¿Qué derechos tiene sobre sus datos?</p>
                  <p>
                    Si tiene una cuenta en este sitio o ha dejado comentarios, puede solicitar un archivo exportado de los datos personales que tenemos sobre usted, incluido los datos que nos ha proporcionado. También puede solicitar que borremos cualquier información personal que tengamos de usted. Esto no incluye ningún dato que estemos obligados a conservar con fines administrativos, legales o de seguridad.
                  </p>
                  <p className="font-bold text-[#142b1f]">Contenido incrustado de otros sitios web</p>
                  <p>
                    Los artículos en este sitio pueden incluir contenido incrustado como: videos, imágenes, artículos, entre otros. Este tipo de contenido de otros sitios web se comporta exactamente de la misma manera que si el visitante hubiera estado en otro sitio web.
                  </p>
                  <p>
                    Estos sitios web pueden recopilar datos sobre usted, usar cookies, incrustar seguimiento adicional de terceros y monitorear su interacción con ese contenido incrustado, incluido el seguimiento de su interacción con el contenido incrustado si tiene una cuenta y ha iniciado sesión en este sitio web.
                  </p>
                </div>
              )}

              {activeLegal === "terminos" && (
                <div className="border-t border-[#142b1f]/15 pt-4 text-xs sm:text-sm text-[#3b473f] leading-relaxed space-y-2 text-left">
                  <p>
                    El envío de este formulario constituye una manifestación de interés para colaborar o recibir información sobre los programas de Fundación Amazonía Productiva y no genera por sí solo un compromiso financiero automático.
                  </p>
                  <p>
                    Nuestro equipo se pondrá en contacto contigo por los canales proporcionados para coordinar los siguientes pasos de tu participación o aporte de acuerdo con la normativa vigente en Ecuador.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
