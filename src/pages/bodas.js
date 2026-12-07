

import Head from "next/head";
import { useState } from "react";
import { FaWhatsapp, FaEnvelope, FaCalendarAlt, FaUsers, FaMapMarkerAlt, FaCar, FaPlane, FaCheckCircle } from "react-icons/fa";

const WHATSAPP_NUMBER = ""; // Agrega aquí tu número con código de país, sin + ni espacios.
const BOOKING_URL = "/"; // Después colocaremos aquí el enlace exacto de reservaciones.

export default function BodasDestino() {
  const [idioma, setIdioma] = useState("es");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [metodo, setMetodo] = useState("whatsapp");

  const [formulario, setFormulario] = useState({
    nombre: "",
    planner: "",
    telefono: "",
    codigoPais: "+52",
    email: "",
    fecha: "",
    lugar: "",
    invitados: "",
    servicios: [],
    detalles: "",
  });

  const textos = {
    es: {
      menu: "Bodas Destino",
      etiqueta: "TRANSPORTE PARA BODAS DESTINO",
      titulo: "El viaje de su boda",
      titulo2: "también merece ser inolvidable.",
      descripcion:
        "Coordinamos el transporte de sus invitados, familiares y pareja para que cada traslado forme parte de una experiencia extraordinaria.",
      cotizar: "Solicitar cotización",
      reservar: "Reservar transporte",
      serviciosTitulo: "Cada traslado, perfectamente coordinado",
      serviciosSub:
        "Diseñamos soluciones de transporte para bodas, celebraciones y eventos especiales.",
      servicios: [
        {
          titulo: "Transporte de invitados",
          texto: "Traslados cómodos entre hoteles, ceremonia y recepción.",
          icono: "users",
        },
        {
          titulo: "Servicio para novios",
          texto: "Atención especial para la pareja y familiares cercanos.",
          icono: "car",
        },
        {
          titulo: "Traslados aeropuerto",
          texto: "Recepción y traslado de invitados desde aeropuertos.",
          icono: "plane",
        },
        {
          titulo: "Rutas y horarios",
          texto: "Coordinación de horarios, puntos de encuentro y regresos.",
          icono: "calendar",
        },
      ],
      plannerTitulo: "Una solución para wedding planners",
      plannerTexto:
        "Trabajamos con organizadores de bodas y venues para facilitar la logística de transporte. Podemos coordinar unidades, rutas y horarios de acuerdo con las necesidades de cada celebración.",
      plannerBoton: "Cotizar evento",
      formularioTitulo: "Cuéntenos sobre su boda",
      formularioSub:
        "Cada celebración es diferente. Comparta los detalles y prepararemos una propuesta personalizada.",
      nombre: "Nombre de contacto o pareja",
      planner: "Wedding planner (opcional)",
      telefono: "Teléfono de contacto",
      email: "Correo electrónico",
      fecha: "Fecha de la boda",
      lugar: "Venue, hotel o lugar del evento",
      invitados: "Número aproximado de invitados",
      serviciosLabel: "¿Qué servicios necesita?",
      opciones: [
        "Transporte de invitados",
        "Traslados aeropuerto",
        "Servicio para novios o VIP",
        "Traslados entre hoteles y venue",
        "Servicio de regreso",
        "Otro servicio",
      ],
      detalles: "Detalles adicionales",
      detallesPlaceholder:
        "Horarios, hoteles, aeropuertos, rutas o cualquier información importante...",
      enviarWhatsapp: "Enviar por WhatsApp",
      enviarEmail: "Enviar por correo",
      contactoTitulo: "Planeemos juntos su transporte",
      contactoTexto:
        "Nuestro equipo le ayudará a organizar los traslados de su celebración.",
      pie: "Transportes MX · Bodas Destino",
      requerido: "Por favor complete su nombre y medio de contacto.",
    },
    en: {
      menu: "Destination Weddings",
      etiqueta: "DESTINATION WEDDING TRANSPORTATION",
      titulo: "Your wedding journey",
      titulo2: "deserves to be unforgettable.",
      descripcion:
        "We coordinate transportation for your guests, family and wedding couple, making every transfer part of an exceptional experience.",
      cotizar: "Request a quote",
      reservar: "Book transportation",
      serviciosTitulo: "Every transfer, perfectly coordinated",
      serviciosSub:
        "Transportation solutions for weddings, celebrations and special events.",
      servicios: [
        {
          titulo: "Guest transportation",
          texto: "Comfortable transfers between hotels, ceremony and reception.",
          icono: "users",
        },
        {
          titulo: "Wedding couple service",
          texto: "Special transportation for the couple and close family.",
          icono: "car",
        },
        {
          titulo: "Airport transfers",
          texto: "Airport pickup and transportation for wedding guests.",
          icono: "plane",
        },
        {
          titulo: "Routes and schedules",
          texto: "Coordination of schedules, meeting points and return trips.",
          icono: "calendar",
        },
      ],
      plannerTitulo: "A transportation partner for wedding planners",
      plannerTexto:
        "We work with wedding planners and venues to simplify transportation logistics. We coordinate vehicles, routes and schedules according to each celebration's needs.",
      plannerBoton: "Quote an event",
      formularioTitulo: "Tell us about your wedding",
      formularioSub:
        "Every celebration is unique. Share the details and we will prepare a personalized proposal.",
      nombre: "Contact name or couple",
      planner: "Wedding planner (optional)",
      telefono: "Contact phone",
      email: "Email address",
      fecha: "Wedding date",
      lugar: "Venue, hotel or event location",
      invitados: "Approximate number of guests",
      serviciosLabel: "Which services do you need?",
      opciones: [
        "Guest transportation",
        "Airport transfers",
        "Wedding couple or VIP service",
        "Hotel and venue transfers",
        "Return transportation",
        "Other service",
      ],
      detalles: "Additional details",
      detallesPlaceholder:
        "Schedules, hotels, airports, routes or any important information...",
      enviarWhatsapp: "Send via WhatsApp",
      enviarEmail: "Send by email",
      contactoTitulo: "Let's plan your transportation",
      contactoTexto:
        "Our team will help you organize transportation for your celebration.",
      pie: "Transportes MX · Destination Weddings",
      requerido: "Please enter your name and a contact method.",
    },
  };

  const t = textos[idioma];

  const cambiarCampo = (e) => {
    const { name, value } = e.target;
    setFormulario((prev) => ({ ...prev, [name]: value }));
  };

  const cambiarServicio = (servicio) => {
    setFormulario((prev) => ({
      ...prev,
      servicios: prev.servicios.includes(servicio)
        ? prev.servicios.filter((item) => item !== servicio)
        : [...prev.servicios, servicio],
    }));
  };

  const prepararMensaje = () => {
    const datos = [
      `Wedding transportation / Transporte para boda`,
      `Name / Nombre: ${formulario.nombre}`,
      `Planner: ${formulario.planner || "N/A"}`,
      `Phone / Teléfono: ${formulario.codigoPais} ${formulario.telefono}`,
      `Email: ${formulario.email}`,
      `Date / Fecha: ${formulario.fecha}`,
      `Venue / Lugar: ${formulario.lugar}`,
      `Guests / Invitados: ${formulario.invitados}`,
      `Services / Servicios: ${formulario.servicios.join(", ") || "To be confirmed"}`,
      `Details / Detalles: ${formulario.detalles || "N/A"}`,
    ];

    return datos.join("\n");
  };

  const enviarWhatsApp = () => {
    if (!formulario.nombre || (!formulario.telefono && !formulario.email)) {
      alert(t.requerido);
      return;
    }

    if (!WHATSAPP_NUMBER) {
      alert(
        "Antes de usar WhatsApp, agrega el número de Transportes MX en la constante WHATSAPP_NUMBER al inicio del archivo."
      );
      return;
    }

    const mensaje = encodeURIComponent(prepararMensaje());
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${mensaje}`,
      "_blank"
    );
  };

  const enviarEmail = () => {
    if (!formulario.nombre || (!formulario.telefono && !formulario.email)) {
      alert(t.requerido);
      return;
    }

    const asunto = encodeURIComponent("Cotización de transporte para boda");
    const cuerpo = encodeURIComponent(prepararMensaje());

    window.location.href = `mailto:contacto@transportesmx.org?subject=${asunto}&body=${cuerpo}`;
  };

  const iconos = {
    users: <FaUsers />,
    car: <FaCar />,
    plane: <FaPlane />,
    calendar: <FaCalendarAlt />,
  };

  return (
    <>
      <Head>
        <title>
          Bodas Destino | Transporte para bodas en San Miguel de Allende -
          Transportes MX
        </title>
        <meta
          name="description"
          content="Transporte para bodas destino en San Miguel de Allende. Traslados de invitados, novios, aeropuertos, hoteles y venues con Transportes MX."
        />
        <meta
          name="keywords"
          content="transporte bodas destino, transporte bodas San Miguel de Allende, wedding transportation, transporte invitados boda"
        />
        <meta property="og:title" content="Bodas Destino | Transportes MX" />
        <meta
          property="og:description"
          content="Coordinación de transporte para bodas destino y celebraciones especiales."
        />
        <meta property="og:type" content="website" />
      </Head>

      <main className="bg-white text-neutral-900">
        {/* Selector de idioma */}
        <div className="flex justify-end gap-2 px-5 py-3">
          <button
            onClick={() => setIdioma("es")}
            aria-label="Español"
            className={`rounded-full px-3 py-1 text-sm ${
              idioma === "es"
                ? "bg-black text-white"
                : "border border-neutral-300"
            }`}
          >
            🇲🇽 ES
          </button>
          <button
            onClick={() => setIdioma("en")}
            aria-label="English"
            className={`rounded-full px-3 py-1 text-sm ${
              idioma === "en"
                ? "bg-black text-white"
                : "border border-neutral-300"
            }`}
          >
            🇺🇸 EN
          </button>
        </div>

        {/* HERO */}
        <section className="relative flex min-h-[620px] items-center overflow-hidden bg-neutral-950">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-60"
            style={{
              backgroundImage: "url('/assets/images/bodas.png')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-black/20" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-6 py-24 md:px-12">
            <div className="max-w-3xl">
              <p className="mb-5 text-sm tracking-[0.3em] text-yellow-400">
                {t.etiqueta}
              </p>

              <h1 className="text-4xl font-light leading-tight text-white md:text-6xl">
                {t.titulo}
                <br />
                <span className="font-semibold text-yellow-400">
                  {t.titulo2}
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-lg leading-8 text-neutral-200">
                {t.descripcion}
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <button
                  onClick={() => setMostrarFormulario(true)}
                  className="rounded-sm bg-yellow-500 px-7 py-4 font-semibold text-black transition hover:bg-yellow-400"
                >
                  {t.cotizar}
                </button>

                <a
                  href={BOOKING_URL}
                  className="rounded-sm border border-white/70 px-7 py-4 font-semibold text-white transition hover:bg-white hover:text-black"
                >
                  {t.reservar}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* SERVICIOS */}
        <section className="mx-auto max-w-7xl px-6 py-20 md:px-12">
          <div className="mx-auto mb-14 max-w-3xl text-center">
            <p className="mb-3 text-sm tracking-[0.25em] text-yellow-600">
              TRANSPORTES MX
            </p>
            <h2 className="text-3xl font-light md:text-4xl">
              {t.serviciosTitulo}
            </h2>
            <p className="mt-5 text-neutral-600">{t.serviciosSub}</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.servicios.map((servicio, index) => (
              <article
                key={index}
                className="border border-neutral-200 bg-white p-7 transition hover:-translate-y-1 hover:shadow-xl"
              >
                <div className="mb-6 text-3xl text-yellow-600">
                  {iconos[servicio.icono]}
                </div>
                <h3 className="mb-3 text-xl font-semibold">
                  {servicio.titulo}
                </h3>
                <p className="leading-7 text-neutral-600">{servicio.texto}</p>
              </article>
            ))}
          </div>
        </section>

        {/* WEDDING PLANNERS */}
        <section className="bg-neutral-950 px-6 py-20 text-white md:px-12">
          <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
            <div>
              <p className="mb-4 text-sm tracking-[0.25em] text-yellow-400">
                PARTNERS & EVENT PLANNERS
              </p>
              <h2 className="text-3xl font-light leading-tight md:text-4xl">
                {t.plannerTitulo}
              </h2>
              <p className="mt-6 leading-8 text-neutral-300">
                {t.plannerTexto}
              </p>

              <button
                onClick={() => setMostrarFormulario(true)}
                className="mt-8 bg-yellow-500 px-7 py-4 font-semibold text-black hover:bg-yellow-400"
              >
                {t.plannerBoton}
              </button>
            </div>

            <div className="flex min-h-[300px] items-center justify-center border border-yellow-500/30 bg-gradient-to-br from-neutral-900 to-black p-10">
              <div className="text-center">
                <FaCheckCircle className="mx-auto mb-5 text-5xl text-yellow-500" />
                <p className="text-xl tracking-wide">
                  Coordinated wedding transportation
                </p>
                <p className="mt-3 text-sm text-neutral-400">
                  San Miguel de Allende · México
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACTO */}
        <section className="px-6 py-20 text-center md:px-12">
          <h2 className="text-3xl font-light md:text-4xl">
            {t.contactoTitulo}
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-neutral-600">
            {t.contactoTexto}
          </p>

          <button
            onClick={() => setMostrarFormulario(true)}
            className="mt-8 bg-black px-8 py-4 font-semibold text-white transition hover:bg-yellow-600"
          >
            {t.cotizar}
          </button>
        </section>

        {/* FORMULARIO DESPLEGABLE */}
        {mostrarFormulario && (
          <section
            id="formulario-cotizacion"
            className="bg-neutral-100 px-5 py-16 md:px-12"
          >
            <div className="mx-auto max-w-4xl rounded-sm bg-white p-6 shadow-xl md:p-10">
              <div className="mb-8 flex items-start justify-between gap-5">
                <div>
                  <h2 className="text-2xl font-semibold md:text-3xl">
                    {t.formularioTitulo}
                  </h2>
                  <p className="mt-3 text-neutral-600">{t.formularioSub}</p>
                </div>

                <button
                  onClick={() => setMostrarFormulario(false)}
                  className="text-2xl text-neutral-500 hover:text-black"
                  aria-label="Cerrar formulario"
                >
                  ×
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  metodo === "whatsapp"
                    ? enviarWhatsApp()
                    : enviarEmail();
                }}
                className="grid gap-5 md:grid-cols-2"
              >
                <label className="block">
                  <span className="mb-2 block text-sm font-medium">
                    {t.nombre} *
                  </span>
                  <input
                    name="nombre"
                    value={formulario.nombre}
                    onChange={cambiarCampo}
                    required
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium">
                    {t.planner}
                  </span>
                  <input
                    name="planner"
                    value={formulario.planner}
                    onChange={cambiarCampo}
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <div>
                  <span className="mb-2 block text-sm font-medium">
                    {t.telefono}
                  </span>
                  <div className="flex">
                    <select
                      name="codigoPais"
                      value={formulario.codigoPais}
                      onChange={cambiarCampo}
                      className="w-28 border border-neutral-300 bg-white px-2"
                    >
                      <option value="+52">🇲🇽 +52</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+1">🇨🇦 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+34">🇪🇸 +34</option>
                    </select>
                    <input
                      name="telefono"
                      type="tel"
                      value={formulario.telefono}
                      onChange={cambiarCampo}
                      placeholder="Número"
                      className="min-w-0 flex-1 border border-neutral-300 px-3 py-3 outline-none focus:border-yellow-500"
                    />
                  </div>
                </div>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium">
                    {t.email}
                  </span>
                  <input
                    name="email"
                    type="email"
                    value={formulario.email}
                    onChange={cambiarCampo}
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium">
                    {t.fecha}
                  </span>
                  <input
                    name="fecha"
                    type="date"
                    value={formulario.fecha}
                    onChange={cambiarCampo}
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-medium">
                    {t.invitados}
                  </span>
                  <input
                    name="invitados"
                    type="number"
                    min="1"
                    value={formulario.invitados}
                    onChange={cambiarCampo}
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <label className="block md:col-span-2">
                  <span className="mb-2 block text-sm font-medium">
                    {t.lugar}
                  </span>
                  <input
                    name="lugar"
                    value={formulario.lugar}
                    onChange={cambiarCampo}
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <div className="md:col-span-2">
                  <p className="mb-3 text-sm font-medium">{t.serviciosLabel}</p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {t.opciones.map((opcion) => (
                      <label
                        key={opcion}
                        className="flex cursor-pointer items-center gap-3 border border-neutral-200 p-3"
                      >
                        <input
                          type="checkbox"
                          checked={formulario.servicios.includes(opcion)}
                          onChange={() => cambiarServicio(opcion)}
                          className="accent-yellow-600"
                        />
                        <span className="text-sm">{opcion}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <label className="block md:col-span-2">
                  <span className="mb-2 block text-sm font-medium">
                    {t.detalles}
                  </span>
                  <textarea
                    name="detalles"
                    value={formulario.detalles}
                    onChange={cambiarCampo}
                    rows={5}
                    placeholder={t.detallesPlaceholder}
                    className="w-full border border-neutral-300 px-4 py-3 outline-none focus:border-yellow-500"
                  />
                </label>

                <div className="md:col-span-2">
                  <p className="mb-3 text-sm font-medium">
                    Elija cómo enviar su solicitud:
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => setMetodo("whatsapp")}
                      className={`flex items-center gap-2 border px-5 py-3 ${
                        metodo === "whatsapp"
                          ? "border-green-600 bg-green-600 text-white"
                          : "border-neutral-300"
                      }`}
                    >
                      <FaWhatsapp /> WhatsApp
                    </button>

                    <button
                      type="button"
                      onClick={() => setMetodo("email")}
                      className={`flex items-center gap-2 border px-5 py-3 ${
                        metodo === "email"
                          ? "border-blue-600 bg-blue-600 text-white"
                          : "border-neutral-300"
                      }`}
                    >
                      <FaEnvelope /> Email
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="mt-3 flex items-center justify-center gap-3 bg-black px-7 py-4 font-semibold text-white transition hover:bg-yellow-600 md:col-span-2"
                >
                  {metodo === "whatsapp"
                    ? t.enviarWhatsapp
                    : t.enviarEmail}
                </button>
              </form>
            </div>
          </section>
        )}

        <footer className="bg-black px-6 py-8 text-center text-sm text-neutral-400">
          {t.pie}
          <p className="mt-2 text-yellow-500">transportesmx.org</p>
        </footer>
      </main>
    </>
  );
}
