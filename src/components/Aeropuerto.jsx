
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
        route: "León / Guanajuato ↔ San Miguel de Allende",
      },
      {
        code: "MEX",
        name: es
          ? "Aeropuerto Internacional de Ciudad de México"
          : "Mexico City International Airport",
        route: "Ciudad de México ↔ San Miguel de Allende",
      },
      {
        code: "GDL",
        name: es
          ? "Aeropuerto Internacional de Guadalajara"
          : "Guadalajara International Airport",
        route: "Guadalajara ↔ San Miguel de Allende",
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
    hidden: {
      opacity: 0,
      y: 35,
    },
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
    hidden: {
      opacity: 0,
      y: 20,
    },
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
      viewport={{
        once: true,
        amount: 0.15,
      }}
      variants={containerVariants}
    >
      {/* Oscurecimiento ligero para conservar los colores de la fotografía */}
      <div className="absolute inset-0 -z-10 bg-black/30" />

      <div className="mx-auto max-w-7xl px-5 pt-24 pb-16 sm:px-8 md:pt-28 md:pb-20 lg:px-12 lg:pt-28 lg:pb-24">

        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-2 lg:gap-16">

          {/* COLUMNA IZQUIERDA */}
          <motion.div
            variants={itemVariants}
            className="flex flex-col"
          >
            <h2 className="mb-5 text-4xl font-bold leading-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl">
              {contenido.title}
            </h2>

            <p className="mb-6 max-w-xl text-base leading-8 text-white drop-shadow-md sm:text-lg">
              {contenido.description}
            </p>

            <h3 className="mb-5 text-lg font-semibold text-white drop-shadow-md sm:text-xl">
              {contenido.subtitle}
            </h3>

            {/* CUATRO AEROPUERTOS */}
            <div className="space-y-3">
              {contenido.airports.map((airport) => (
                <div
                  key={airport.code}
                  className="flex items-center gap-4 rounded-xl border border-white/30 bg-black/25 p-3.5 backdrop-blur-[2px] transition duration-300 hover:bg-black/35 sm:p-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-extrabold tracking-wide text-gray-800 sm:h-14 sm:w-14">
                    {airport.code}
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-white drop-shadow sm:text-base">
                      {airport.name}
                    </p>

                    <p className="mt-1 text-xs text-white/90 sm:text-sm">
                      {airport.route}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* COLUMNA DERECHA */}
          <motion.div
            variants={itemVariants}
            className="flex h-full flex-col lg:pl-10"
          >

            {/* TÍTULO Y DESCRIPCIÓN: UN POCO MÁS ABAJO */}
            <div className="lg:pt-12">
              <h3 className="mb-5 text-3xl font-semibold leading-tight text-white drop-shadow-lg sm:text-4xl">
                {contenido.cityTitle}
              </h3>

              <div className="mb-6 h-1 w-16 rounded-full bg-white/80" />

              <p className="max-w-lg text-base leading-8 text-white drop-shadow-md sm:text-lg">
                {contenido.cityDescription}
              </p>
            </div>

            {/* BOTÓN Y TEXTO AL FINAL */}
            <div className="mt-auto flex flex-col items-start pt-10">

              {/* BOTÓN PRIMERO */}
              <Link
                href="/reservar"
                className="inline-flex items-center justify-center rounded-full bg-white px-9 py-4 text-base font-bold text-gray-900 shadow-xl transition duration-300 hover:-translate-y-1 hover:bg-gray-100"
              >
                {contenido.button}

                <span className="ml-3 text-xl" aria-hidden="true">
                  →
                </span>
              </Link>

              {/* TEXTO DE SERVICIO DEBAJO DEL BOTÓN */}
              <p className="mt-5 text-xs leading-6 text-white drop-shadow-md sm:text-sm">
                {contenido.note}
              </p>

            </div>
          </motion.div>

        </div>
      </div>
    </motion.section>
  );
}

export default Aeropuerto;
