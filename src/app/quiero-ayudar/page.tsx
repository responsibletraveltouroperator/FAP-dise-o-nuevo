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

  const [openPoliticas, setOpenPoliticas] = useState(false);
  const [openTerminos, setOpenTerminos] = useState(false);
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

          {/* Política / Términos debajo del formulario: pegados; al hover se despliegan */}
          <div id="politicas" className="mt-6 flex flex-wrap items-start justify-end gap-x-3 gap-y-2 text-right">
            <div
              className="max-w-sm text-left -translate-x-[75px]"
              onMouseEnter={() => {
                setOpenPoliticas(true);
                setOpenTerminos(false);
              }}
              onMouseLeave={() => setOpenPoliticas(false)}
            >
              <button
                type="button"
                className="text-sm font-bold text-[#142b1f] border-b border-[#142b1f]/35 pb-0.5 hover:border-[#142b1f] transition-colors cursor-pointer"
              >
                Política de Privacidad
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ease-out ${
                  openPoliticas ? "max-h-64 opacity-100 mt-3" : "max-h-0 opacity-0 mt-0"
                }`}
              >
                <div className="text-xs sm:text-sm text-[#3b473f] leading-relaxed space-y-2 text-left">
                  <p>
                    Fundación Amazonía Productiva trata los datos personales ingresados en este formulario (nombre, correo electrónico, número de contacto y comentarios) exclusivamente para gestionar tu solicitud de apoyo, voluntariado, alianzas o donaciones.
                  </p>
                  <p>
                    No compartimos, vendemos ni cedemos tu información a terceros. Puedes solicitar la actualización o eliminación de tus datos en cualquier momento escribiendo a{" "}
                    <a href="mailto:support@fapecuador.org" className="underline font-semibold text-[#142b1f]">
                      support@fapecuador.org
                    </a>
                    .
                  </p>
                </div>
              </div>
            </div>

            <span className="text-[#142b1f]/35 text-sm font-bold pt-0.5" aria-hidden>
              ·
            </span>
            <div
              className="max-w-sm text-left -translate-x-[30px]"
              onMouseEnter={() => {
                setOpenTerminos(true);
                setOpenPoliticas(false);
              }}
              onMouseLeave={() => setOpenTerminos(false)}
            >
              <button
                type="button"
                className="text-sm font-bold text-[#142b1f] border-b border-[#142b1f]/35 pb-0.5 hover:border-[#142b1f] transition-colors cursor-pointer"
              >
                Términos y Condiciones
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ease-out ${
                  openTerminos ? "max-h-64 opacity-100 mt-3" : "max-h-0 opacity-0 mt-0"
                }`}
              >
                <div className="text-xs sm:text-sm text-[#3b473f] leading-relaxed space-y-2 text-left">
                  <p>
                    El envío de este formulario constituye una manifestación de interés para colaborar o recibir información sobre los programas de Fundación Amazonía Productiva y no genera por sí solo un compromiso financiero automático.
                  </p>
                  <p>
                    Nuestro equipo se pondrá en contacto contigo por los canales proporcionados para coordinar los siguientes pasos de tu participación o aporte de acuerdo con la normativa vigente en Ecuador.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
