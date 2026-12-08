
import React, { Fragment, useEffect, useState } from "react";
import Head from "next/head";

import About from "@/components/About";
import Boda from "@/components/Bodas";
import Chofer from "@/components/Chofer";
import Ejecutivo from "@/components/Ejecutivo";
import Faqs from "@/components/Faqs";
import Galeria from "@/components/Galeria";
import Hero from "@/components/Hero";
import Testimonios from "@/components/Testimonios";
import Tours from "@/components/Tours";
import Autobus from "@/components/Autobus";
import Clientes from "@/components/Clientes";
import Clientes2 from "@/components/Clientes2";

/* Barra de progreso de desplazamiento */
function BarraProgresoScroll() {
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    let frame = null;

    const actualizarProgreso = () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }

      frame = window.requestAnimationFrame(() => {
        const documento = document.documentElement;
        const alturaDocumento = Math.max(
          documento.scrollHeight,
          document.body.scrollHeight
        );

        const distanciaRecorrible =
          alturaDocumento - window.innerHeight;

        const porcentaje =
          distanciaRecorrible > 0
            ? (window.scrollY / distanciaRecorrible) * 100
            : 0;

        setProgreso(
          Math.min(100, Math.max(0, porcentaje))
        );

        frame = null;
      });
    };

    actualizarProgreso();

    window.addEventListener("scroll", actualizarProgreso, {
      passive: true,
    });

    window.addEventListener("resize", actualizarProgreso);

    return () => {
      if (frame !== null) {
        window.cancelAnimationFrame(frame);
      }

      window.removeEventListener(
        "scroll",
        actualizarProgreso
      );

      window.removeEventListener(
        "resize",
        actualizarProgreso
      );
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: "64px",
        left: 0,
        right: 0,
        width: "100%",
        height: "6px",
        zIndex: 2147483000,
        pointerEvents: "none",
        background: "rgba(255,255,255,0.18)",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${progreso}%`,
          height: "100%",
          background:
            "linear-gradient(90deg, #16a34a 0%, #facc15 55%, #ef4444 100%)",
          transition: "width 100ms linear",
          boxShadow: "0 0 7px rgba(250,204,21,0.35)",
        }}
      />
    </div>
  );
}

export default function Home() {
  return (
    <Fragment>
      <Head>
        <title>
          Transportes MX - Traslados Seguros y Confiables en San Miguel de Allende
        </title>
      </Head>

      {/* Barra de progreso de la página principal */}
      <BarraProgresoScroll />

      <Hero />

      <About />

      <Boda />

      <Chofer />

      <Ejecutivo />

      <Autobus />

      <Tours />

      <Testimonios />

      <Galeria />

      <Faqs />

      <Clientes />

      <Clientes2 />
    </Fragment>
  );
}
