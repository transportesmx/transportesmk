
import React, { useContext } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { AppContext } from "@/Context/AppContext";

function Aeropuerto() {
  const { idioma } = useContext(AppContext);
  const es = idioma?.nombre !== "EN";

  const contenido = {
    title: es ? "Traslado Aeropuerto" : "Airport Transfers",

    description: es
      ? "Servicio privado de transporte, cómodo, seguro y confiable desde y hacia los principales aeropuertos."
      : "Private transportation service, comfortable, safe and reliable, to and from major airports.",

    subtitle: es
      ? "Conectamos San Miguel de Allende con los principales aeropuertos."
      : "We connect San Miguel de Allende with major airports.",

    airports: [
      {
        code: "QRO",
        name: es
          ? "Aeropuerto Internacional de Querétaro"
          : "Querétaro International Airport",
        route: "Querétaro ↔ San Miguel de Allende",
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

    cityTitle: es
      ? "Traslados entre ciudades"
      : "Intercity Transportation",

    cityDescription: es
      ? "También ofrecemos traslados privados entre San Miguel de Allende, Querétaro, León, Dolores Hidalgo, Guanajuato y Ciudad de México. Disfruta de un servicio personalizado para tus viajes de negocios, turismo o cualquier ocasión."
      : "We also provide private transfers between San Miguel de Allende, Querétaro, León, Dolores Hidalgo, Guanajuato and Mexico City. Enjoy personalized transportation for business trips, tourism or any occasion.",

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
      transition: {
        duration: 0.5,
        ease: "easeOut",
      },
    },
  };

  return (
    <motion.section
      id="Aeropuerto"
      className="relative isolate w-full overflow-hidden bg-cover bg-center text-white"
      style={{
        backgroundImage: "url('/assets/images/aeropuerto.png')",
        backgroundPosition: "center center",
      }}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
      variants={containerVariants}
    >
      {/* Sombra neutral y ligera, sin filtro azul */}
      <div className="absolute inset-0 -z-10 bg-black/30" />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 md:py-20 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">

          {/* Lado izquierdo */}
          <motion.div variants={itemVariants}>

            <h2 className="mb-5 text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl drop-shadow-lg">
              {contenido.title}
            </h2>

            <p className="mb-7 max-w-xl text-base leading-8 text-white sm:text-lg drop-shadow-md">
              {contenido.description}
            </p>

            <h3 className="mb-5 text-lg font-semibold text-white sm:text-xl drop-shadow-md">
              {contenido.subtitle}
            </h3>

            <div className="mb-8 space-y-4">
              {contenido.airports.map((airport) => (
                <div
                  key={airport.code}
                  className="flex items-center gap-4 rounded-xl border border-white/30 bg-black/25 p-4 backdrop-blur-[2px] transition duration-300 hover:bg-black/35"
                >
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-extrabold tracking-wide text-gray-800">
                    {airport.code}
                  </div>

                  <div>
                    <p className="font-semibold text-white drop-shadow">
                      {airport.name}
                    </p>

                    <p className="mt-1 text-sm text-white/90">
                      {airport.route}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <Link
              href="/reservar"
              className="inline-flex items-center justify-center rounded-full bg-white px-9 py-4 text-base font-bold text-gray-900 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-gray-100"
            >
              {contenido.button}
              <span className="ml-3 text-xl" aria-hidden="true">
                →
              </span>
            </Link>

            <p className="mt-5 text-xs leading-6 text-white sm:text-sm drop-shadow-md">
              {contenido.note}
            </p>
          </motion.div>

          {/* Lado derecho: texto sencillo, sin recuadros */}
          <motion.div
            variants={itemVariants}
            className="lg:pl-10"
          >
            <h3 className="mb-5 text-3xl font-semibold leading-tight text-white sm:text-4xl drop-shadow-lg">
              {contenido.cityTitle}
            </h3>

            <div className="mb-6 h-1 w-16 rounded-full bg-white/80" />

            <p className="max-w-lg text-base leading-8 text-white sm:text-lg drop-shadow-md">
              {contenido.cityDescription}
            </p>
          </motion.div>

        </div>
      </div>
    </motion.section>
  );
}

export default Aeropuerto;
