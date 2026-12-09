
import React, { useContext } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AppContext } from "@/Context/AppContext";

function Aeropuerto() {
  const { traduccion, idioma } = useContext(AppContext);

  const es = idioma?.nombre !== "EN";

  const contenido = {
    title:
      traduccion?.aeropuerto?.title ||
      (es ? "Traslados de Aeropuerto" : "Airport Transfers"),

    description:
      traduccion?.aeropuerto?.description ||
      (es
        ? "Viaja con comodidad y seguridad con nuestro servicio privado de transporte desde y hacia los principales aeropuertos."
        : "Travel comfortably and safely with our private transportation service to and from major airports."),

    subtitle: es
      ? "Conectamos San Miguel de Allende con los principales aeropuertos"
      : "Connecting San Miguel de Allende with major airports",

    airports: [
      {
        code: "QRO",
        name: es
          ? "Aeropuerto Internacional de Querétaro"
          : "Querétaro International Airport",
        route: es
          ? "Querétaro ↔ San Miguel de Allende"
          : "Querétaro ↔ San Miguel de Allende",
      },
      {
        code: "BJX",
        name: es
          ? "Aeropuerto Internacional del Bajío"
          : "Guanajuato International Airport",
        route: es
          ? "León / Guanajuato ↔ San Miguel de Allende"
          : "León / Guanajuato ↔ San Miguel de Allende",
      },
      {
        code: "MEX",
        name: es
          ? "Aeropuerto Internacional de Ciudad de México"
          : "Mexico City International Airport",
        route: es
          ? "Ciudad de México ↔ San Miguel de Allende"
          : "Mexico City ↔ San Miguel de Allende",
      },
    ],

    connectionsTitle: es
      ? "También realizamos traslados entre ciudades"
      : "We also provide intercity transportation",

    cities: es
      ? [
          "San Miguel de Allende",
          "Querétaro",
          "León",
          "Dolores Hidalgo",
          "Guanajuato Capital",
          "Ciudad de México",
        ]
      : [
          "San Miguel de Allende",
          "Querétaro",
          "León",
          "Dolores Hidalgo",
          "Guanajuato City",
          "Mexico City",
        ],

    button: es ? "Reservar ahora" : "Book now",

    note: es
      ? "Traslados privados · Servicio personalizado · Atención profesional"
      : "Private transfers · Personalized service · Professional attention",
  };

  const containerVariants = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        ease: "easeOut",
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: "easeOut" },
    },
  };

  return (
    <motion.section
      id="Aeropuerto"
      className="relative isolate w-full overflow-hidden bg-cover bg-center text-white"
      style={{
        backgroundImage: "url('/assets/images/aeropuerto.png')",
        backgroundPosition: "center",
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={containerVariants}
    >
      {/* Fondo azul para mantener la lectura del contenido */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172f]/95 via-[#08264a]/85 to-[#06172f]/65" />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* Columna izquierda */}
          <motion.div variants={itemVariants}>
            <span className="mb-4 inline-block rounded-full border border-blue-200/40 bg-blue-300/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-100">
              Transportes MX
            </span>

            <h2 className="mb-5 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              {contenido.title}
            </h2>

            <p className="mb-7 max-w-xl text-base leading-8 text-blue-50 sm:text-lg">
              {contenido.description}
            </p>

            <h3 className="mb-5 text-lg font-semibold text-white sm:text-xl">
              {contenido.subtitle}
            </h3>

            <div className="mb-8 space-y-4">
              {contenido.airports.map((airport) => (
                <div
                  key={airport.code}
                  className="flex items-center gap-4 rounded-xl border border-white/15 bg-white/10 p-4 shadow-lg backdrop-blur-sm transition duration-300 hover:border-blue-200/60 hover:bg-white/15"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-extrabold tracking-wide text-[#0b2b50]">
                    {airport.code}
                  </div>

                  <div>
                    <p className="font-semibold text-white">
                      {airport.name}
                    </p>
                    <p className="mt-1 text-sm text-blue-100">
                      {airport.route}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/reservar"
              className="inline-flex items-center justify-center rounded-full bg-white px-9 py-4 text-base font-bold text-[#08264a] shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-blue-100 hover:shadow-2xl"
            >
              {contenido.button}
              <span className="ml-3 text-xl" aria-hidden="true">
                →
              </span>
            </Link>

            <p className="mt-5 text-xs leading-6 text-blue-100 sm:text-sm">
              {contenido.note}
            </p>
          </motion.div>

          {/* Columna derecha */}
          <motion.div
            variants={itemVariants}
            className="rounded-2xl border border-white/20 bg-[#071b34]/75 p-6 shadow-2xl backdrop-blur-md sm:p-8"
          >
            <div className="mb-7 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-400/20 text-2xl">
                <span aria-hidden="true">✈</span>
              </div>

              <h3 className="text-xl font-bold leading-snug sm:text-2xl">
                {contenido.connectionsTitle}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {contenido.cities.map((city) => (
                <div
                  key={city}
                  className="flex items-center gap-3 rounded-lg bg-white/10 px-4 py-4 text-sm font-medium text-white transition duration-300 hover:bg-white/20"
                >
                  <span className="text-blue-300" aria-hidden="true">
                    ◆
                  </span>
                  {city}
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-white/15 pt-6">
              <p className="text-sm leading-7 text-blue-100">
                {es
                  ? "Organiza tu traslado con anticipación y disfruta de un viaje cómodo desde tu punto de origen hasta tu destino."
                  : "Arrange your transfer in advance and enjoy a comfortable journey from your pickup point to your destination."}
              </p>
            </div>
          </motion.div>

        </div>
      </div>
    </motion.section>
  );
}

export default Aeropuerto;
