
import Head from "next/head";
import { useState, useContext, useEffect, useRef } from "react";
import {
  FaCalendarAlt,
  FaClipboardList,
  FaBus,
  FaGlassCheers,
  FaUsers,
  FaCar,
  FaPlane,
  FaCheckCircle,
  FaTimes,
  FaChevronLeft,
  FaChevronRight,
  FaImage,
  FaSuitcase,
  FaHandshake,
} from "react-icons/fa";
import { AppContext } from "@/Context/AppContext";
import { getCountries, getCountryCallingCode } from "libphonenumber-js";

// CONFIGURACIÓN
// WhatsApp: número con código de país, sin +, espacios ni guiones.
const WHATSAPP_NUMBER = "";
// La galería se carga automáticamente desde public/galeria-bodas vía API.
// Admite JPG, JPEG, PNG, WebP, GIF, HEIC y HEIF.



// Catálogo internacional completo de países y códigos telefónicos.
const nombrePais = (iso, idioma = "es") => {
  try {
    return new Intl.DisplayNames([idioma], { type: "region" }).of(iso) || iso;
  } catch {
    return iso;
  }
};

const emojiBandera = (iso = "MX") =>
  iso.toUpperCase().replace(/[A-Z]/g, (letter) =>
    String.fromCodePoint(127397 + letter.charCodeAt(0))
  );

const PAISES_LADA = (() => {
  const lista = getCountries().map((iso) => {
    try {
      return { iso, lada: `+${getCountryCallingCode(iso)}`, nombre: nombrePais(iso, "es") };
    } catch {
      return null;
    }
  }).filter(Boolean).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const mexico = lista.find((pais) => pais.iso === "MX");
  return [mexico, ...lista.filter((pais) => pais.iso !== "MX")].filter(Boolean);
})();

function BanderaLada({ iso }) {
  return (
    <span aria-hidden="true" className="inline-flex w-6 shrink-0 items-center justify-center text-[21px] leading-none">
      {emojiBandera(iso)}
    </span>
  );
}

export default function BodasDestino() {
  const { idioma: idiomaGlobal } = useContext(AppContext);

  const idiomaPagina = idiomaGlobal?.nombre === "EN" ? "en" : "es";

  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [mostrarSelectorPais, setMostrarSelectorPais] = useState(false);
  const [busquedaPais, setBusquedaPais] = useState("");
  const [enviandoSolicitud, setEnviandoSolicitud] = useState(false);
  const fechaBodaRef = useRef(null);
  const [progresoPagina, setProgresoPagina] = useState(0);

  // Artículos de bodas publicados por Soro: se cargan desde nuestra API.
  const [articulosBodas, setArticulosBodas] = useState([]);
  const [articuloActivo, setArticuloActivo] = useState(0);
  const [articulosCargando, setArticulosCargando] = useState(true);
  const [articulosPausados, setArticulosPausados] = useState(false);

  useEffect(() => {
    let cancelado = false;

    fetch("/api/bodas-articulos")
      .then((response) => {
        if (!response.ok) throw new Error("No se pudieron cargar los artículos");
        return response.json();
      })
      .then((data) => {
        if (cancelado) return;
        const lista = Array.isArray(data.articles) ? data.articles : [];
        setArticulosBodas(lista);
        setArticuloActivo(0);
        setArticulosCargando(false);
      })
      .catch((error) => {
        console.error("Error cargando artículos de bodas:", error);
        if (!cancelado) {
          setArticulosBodas([]);
          setArticulosCargando(false);
        }
      });

    return () => { cancelado = true; };
  }, []);

  useEffect(() => {
    if (articulosPausados || articulosBodas.length < 2) return;

    const intervalo = window.setInterval(() => {
      setArticuloActivo((actual) => (actual + 1) % articulosBodas.length);
    }, 7000);

    return () => window.clearInterval(intervalo);
  }, [articulosPausados, articulosBodas.length]);

  const cambiarArticulo = (direccion) => {
    if (articulosBodas.length < 2) return;
    setArticuloActivo((actual) =>
      (actual + direccion + articulosBodas.length) % articulosBodas.length
    );
  };

  // Barra de progreso multicolor: acompaña el desplazamiento de la página.
  useEffect(() => {
    let framePendiente = false;

    const actualizarProgreso = () => {
      if (framePendiente) return;
      framePendiente = true;
      window.requestAnimationFrame(() => {
        const alturaRecorrible =
          document.documentElement.scrollHeight - window.innerHeight;
        const porcentaje = alturaRecorrible > 0
          ? (window.scrollY / alturaRecorrible) * 100
          : 0;
        setProgresoPagina(Math.min(100, Math.max(0, porcentaje)));
        framePendiente = false;
      });
    };

    actualizarProgreso();
    window.addEventListener("scroll", actualizarProgreso, { passive: true });
    window.addEventListener("resize", actualizarProgreso);
    return () => {
      window.removeEventListener("scroll", actualizarProgreso);
      window.removeEventListener("resize", actualizarProgreso);
    };
  }, []);
  const [metodo] = useState("email");
  const [fotosVehiculos, setFotosVehiculos] = useState([0, 0, 0]);
  const [fotosNoDisponibles, setFotosNoDisponibles] = useState({});
  const [fotoGaleriaActiva, setFotoGaleriaActiva] = useState(0);
  const [fotoGaleriaAmpliada, setFotoGaleriaAmpliada] = useState(false);
  const [galeriaDeslizamiento, setGaleriaDeslizamiento] = useState(0);
  const [proporcionesGaleria, setProporcionesGaleria] = useState({});
  const [galeriaVehiculos, setGaleriaVehiculos] = useState([]);
  const [galeriaPausada, setGaleriaPausada] = useState(false);
  const galeriaArrastre = useRef(null);
  const galeriaSeArrastro = useRef(false);
  const [imagenesConvertidas, setImagenesConvertidas] = useState({});
  const [galeriaError, setGaleriaError] = useState("");

  // Consulta los archivos existentes en public/galeria-bodas.
  useEffect(() => {
    let cancelado = false;
    fetch("/api/galeria-bodas")
      .then((respuesta) => {
        if (!respuesta.ok) throw new Error("No se pudo consultar la galería");
        return respuesta.json();
      })
      .then((datos) => {
        if (!cancelado) {
          setGaleriaVehiculos(Array.isArray(datos.images) ? datos.images : []);
          setFotoGaleriaActiva(0);
          setGaleriaError("");
        }
      })
      .catch(() => {
        if (!cancelado) setGaleriaError(idiomaPagina === "en"
          ? "Gallery images could not be loaded. Please check the deployment."
          : "No se pudieron cargar las fotografías. Revisa el despliegue de Vercel.");
      });
    return () => { cancelado = true; };
  }, [idiomaPagina]);

  // Convierte HEIC/HEIF del iPhone en el navegador a JPEG para poder mostrarlas.
  useEffect(() => {
    let cancelado = false;
    const urlsTemporales = [];
    async function convertirFotosApple() {
      const pendientes = galeriaVehiculos.filter((foto) => /\.(heic|heif)$/i.test(foto.name));
      if (!pendientes.length) return;
      try {
        const modulo = await import("heic2any");
        const convertir = modulo.default || modulo;
        for (const foto of pendientes) {
          try {
            const respuesta = await fetch(foto.src);
            if (!respuesta.ok) continue;
            const archivo = await respuesta.blob();
            const resultado = await convertir({ blob: archivo, toType: "image/jpeg", quality: 0.86 });
            const blobFinal = Array.isArray(resultado) ? resultado[0] : resultado;
            const url = URL.createObjectURL(blobFinal);
            urlsTemporales.push(url);
            if (!cancelado) setImagenesConvertidas((actual) => ({ ...actual, [foto.name]: url }));
          } catch (errorFoto) {
            console.warn("No se pudo convertir la imagen HEIC:", foto.name, errorFoto);
          }
        }
      } catch (errorModulo) {
        console.error("Falta instalar heic2any. Ejecuta: npm install heic2any", errorModulo);
      }
    }
    convertirFotosApple();
    return () => {
      cancelado = true;
      urlsTemporales.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [galeriaVehiculos]);

  // Reproducción automática cada 3 segundos. Se pausa mientras el usuario
  // está sobre la galería o la está usando con el teclado.
  useEffect(() => {
    if (galeriaPausada || galeriaVehiculos.length < 2) return;

    const intervalo = window.setInterval(() => {
      setFotoGaleriaActiva((actual) =>
        (actual + 1) % galeriaVehiculos.length
      );
    }, 3000);

    return () => window.clearInterval(intervalo);
  }, [galeriaPausada, galeriaVehiculos.length]);

  const [formulario, setFormulario] = useState({
    nombre: "",
    planner: "",
    telefono: "",
    codigoPais: "MX|+52",
    email: "",
    fecha: "",
    lugar: "",
    invitados: "",
    servicios: [],
    detalles: "",
  });

  const textos = {
    es: {
      etiqueta: "TRANSPORTE PARA BODAS DESTINO",
      titulo: "El viaje de su boda",
      titulo2: "también merece ser inolvidable.",
      descripcion:
        "Coordinamos el transporte de sus invitados, familiares y pareja para que cada traslado forme parte de una experiencia extraordinaria.",
      cotizar: "Solicitar cotización",
      serviciosTitulo: "Cada traslado, perfectamente coordinado",
      serviciosSub:
        "Diseñamos soluciones de transporte para bodas, celebraciones y eventos especiales.",
      servicios: [
        {
          titulo: "Transporte de invitados",
          texto:
            "Distribución de grupos y unidades según el itinerario de la celebración.",
          icono: "users",
        },
        {
          titulo: "Servicio para novios",
          texto:
            "Un vehículo reservado para la pareja, con atención discreta y personalizada.",
          icono: "car",
        },
        {
          titulo: "Traslados aeropuerto",
          texto:
            "Organización de llegadas y conexión inicial con el alojamiento del evento.",
          icono: "plane",
        },
        {
          titulo: "Rutas y horarios",
          texto:
            "Puntos de reunión y horarios definidos para cada etapa del itinerario.",
          icono: "calendar",
        },
      ],
      plannerEtiqueta: "WEDDING PLANNERS & EVENTOS",
      plannerTitulo: "Una solución para wedding planners",
      plannerTexto:
        "Trabajamos con organizadores de bodas y venues para facilitar la logística de transporte. Podemos coordinar unidades, rutas y horarios de acuerdo con las necesidades de cada celebración.",
      plannerBoton: "Cotizar evento",
      contactoTitulo: "Planeemos juntos su transporte",
      contactoTexto:
        "Nuestro equipo le ayudará a organizar los traslados de su celebración.",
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
        "Transporte para invitados",
        "Traslados aeropuerto",
        "Servicio para novios VIP",
        "Traslado entre hoteles y venue",
        "Otro servicio",
      ],
      detalles: "Detalles adicionales",
      detallesPlaceholder:
        "Horarios, puntos de encuentro, rutas o cualquier información importante...",
      requerido:
        "Por favor complete su nombre y al menos un medio de contacto.",
      telefonoPlaceholder: "Número de teléfono",
      pie: "Transportes MX · Bodas Destino",
      cerrar: "Cerrar formulario",
    },

    en: {
      etiqueta: "DESTINATION WEDDING TRANSPORTATION",
      titulo: "Your wedding journey",
      titulo2: "deserves to be unforgettable.",
      descripcion:
        "We coordinate transportation for your guests, family and wedding couple, making every transfer part of an exceptional experience.",
      cotizar: "Request a quote",
      serviciosTitulo: "Every transfer, perfectly coordinated",
      serviciosSub:
        "Transportation solutions for weddings, celebrations and special events.",
      servicios: [
        {
          titulo: "Guest transportation",
          texto:
            "Group and vehicle planning according to the celebration itinerary.",
          icono: "users",
        },
        {
          titulo: "Wedding couple service",
          texto:
            "A dedicated vehicle for the couple, with discreet and personalized attention.",
          icono: "car",
        },
        {
          titulo: "Airport transfers",
          texto:
            "Arrival coordination and the initial connection to event accommodation.",
          icono: "plane",
        },
        {
          titulo: "Routes and schedules",
          texto:
            "Meeting points and departure times arranged for each itinerary stage.",
          icono: "calendar",
        },
      ],
      plannerEtiqueta: "WEDDING PLANNERS & EVENTS",
      plannerTitulo: "A transportation partner for wedding planners",
      plannerTexto:
        "We work with wedding planners and venues to simplify transportation logistics. We coordinate vehicles, routes and schedules according to each celebration's needs.",
      plannerBoton: "Quote an event",
      contactoTitulo: "Let's plan your transportation",
      contactoTexto:
        "Our team will help you organize transportation for your celebration.",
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
        "VIP transportation for the couple",
        "Transfers between hotels and venue",
        "Other service",
      ],
      detalles: "Additional details",
      detallesPlaceholder:
        "Schedules, meeting points, routes or any important information...",
      requerido:
        "Please enter your name and at least one contact method.",
      telefonoPlaceholder: "Phone number",
      pie: "Transportes MX · Destination Weddings",
      cerrar: "Close form",
    },
  };

  const t = textos[idiomaPagina];

  // Cada vehículo tiene un carrusel independiente de cinco espacios para fotografías.
  const flotilla = idiomaPagina === "en"
    ? [
        {
          nombre: "Chevrolet Suburban",
          capacidad: "Up to 6 passengers",
          descripcion: "A spacious and comfortable vehicle for VIP transfers and transportation for the wedding couple. Captain's chairs provide an exclusive, relaxing experience throughout the journey.",
          detalles: ["Captain's chairs", "VIP service", "Ideal for the couple"],
        },
        {
          nombre: "Toyota Hiace",
          capacidad: "Up to 12 passengers",
          descripcion: "A roomy, comfortable van for guest groups, with luggage space and reclining seats. An excellent choice for transfers between hotels, venues and airports.",
          detalles: ["Reclining seats", "Luggage space", "Guest and airport transfers"],
        },
        {
          nombre: "Mercedes-Benz Sprinter",
          capacidad: "Up to 20 passengers",
          descripcion: "Our high-capacity option for larger groups, with wide comfortable seats and room for luggage. Ideal for event, airport and hotel-to-venue transfers.",
          detalles: ["Wide comfortable seats", "Luggage space", "Recommended for guests in San Miguel"],
        },
      ]
    : [
        {
          nombre: "Chevrolet Suburban",
          capacidad: "Hasta 6 pasajeros",
          descripcion: "Una unidad amplia y confortable, ideal para traslados VIP y transporte de los novios. Sus asientos tipo capitán brindan una experiencia exclusiva y cómoda durante cada recorrido.",
          detalles: ["Asientos tipo capitán", "Servicio VIP", "Ideal para los novios"],
        },
        {
          nombre: "Toyota Hiace",
          capacidad: "Hasta 12 pasajeros",
          descripcion: "Una van espaciosa y cómoda para grupos de invitados. Cuenta con espacio para maletas y asientos reclinables; es excelente para traslados entre hoteles, venues y aeropuertos.",
          detalles: ["Asientos reclinables", "Espacio para equipaje", "Traslados de invitados y aeropuerto"],
        },
        {
          nombre: "Mercedes-Benz Sprinter",
          capacidad: "Hasta 20 pasajeros",
          descripcion: "Nuestra opción de mayor capacidad para grupos numerosos. Ofrece asientos amplios y cómodos, además de espacio para equipaje; ideal para eventos, aeropuertos y conexiones entre hoteles y venues.",
          detalles: ["Asientos amplios y cómodos", "Espacio para equipaje", "Recomendada para invitados en San Miguel"],
        },
      ];

  // Rutas de fotografías. En Next.js, todo lo que está en /public
  // se solicita desde la raíz del sitio; por eso NO se incluye "public".
  // Las imágenes de Suburban se mantienen aisladas de Hiace y Sprinter.
  // Cada vehículo muestra únicamente 2 fotografías: exterior (1) e interior (2).
  // Coloca estos archivos dentro de public/vehiculos con estos nombres exactos:
  // suburban-01.jpg, suburban-02.jpg
  // toyota-hiace-01.jpg, toyota-hiace-02.jpg
  // sprinter-01.jpg, sprinter-02.jpg
  const fotosFlotilla = [
    ["/vehiculos/suburban-01.jpg", "/vehiculos/suburban-02.jpg"],
    ["/vehiculos/toyota-hiace-01.jpg", "/vehiculos/toyota-hiace-02.jpg"],
    ["/vehiculos/sprinter-01.jpg", "/vehiculos/sprinter-02.jpg"],
  ];

  // Si una fotografía tiene extensión distinta en el repositorio,
  // probar variantes del MISMO nombre, sin sustituirla por otro vehículo.
  const variantesRutaFoto = (ruta) => {
    const base = ruta.replace(/\.(jpe?g|png|webp)$/i, "");
    return [
      ruta,
      `${base}.jpg`,
      `${base}.jpeg`,
      `${base}.png`,
      `${base}.webp`,
    ].filter((valor, indice, arreglo) => arreglo.indexOf(valor) === indice);
  };

  const cambiarFotoVehiculo = (indice, direccion) => {
    setFotosVehiculos((actuales) =>
      actuales.map((foto, i) =>
        i === indice
          ? (foto + direccion + fotosFlotilla[indice].length) % fotosFlotilla[indice].length
          : foto
      )
    );
  };

  const iconos = {
    users: <FaUsers />,
    car: <FaCar />,
    plane: <FaPlane />,
    calendar: <FaCalendarAlt />,
  };

  const cambiarCampo = (e) => {
    const { name, value } = e.target;

    setFormulario((prev) => ({
      ...prev,
      [name]: value,
    }));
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
      "SOLICITUD DE COTIZACIÓN - BODAS DESTINO",
      "",
      `Nombre: ${formulario.nombre}`,
      `Wedding planner: ${formulario.planner || "No indicado"}`,
      `Teléfono: ${formulario.codigoPais.split("|")[1] || formulario.codigoPais} ${formulario.telefono}`,
      `Correo: ${formulario.email || "No indicado"}`,
      `Medio preferido de contacto: ${metodo === "whatsapp" ? "WhatsApp" : "Correo electrónico"}`,
      `Fecha: ${formulario.fecha || "Por confirmar"}`,
      `Lugar: ${formulario.lugar || "Por confirmar"}`,
      `Invitados: ${formulario.invitados || "Por confirmar"}`,
      `Servicios: ${
        formulario.servicios.join(", ") || "Por definir"
      }`,
      `Detalles: ${formulario.detalles || "Sin detalles adicionales"}`,
    ];

    return datos.join("\n");
  };

  const validarFormulario = () => {
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formulario.email.trim());
    if (!formulario.nombre.trim() || !emailValido) {
      alert(idiomaPagina === "en"
        ? "Please enter your name and a valid email address so we can send your confirmation."
        : "Por favor indique su nombre y un correo electrónico válido para recibir la confirmación.");
      return false;
    }
    return true;
  };

  const enviarSolicitud = async () => {
    if (!validarFormulario() || enviandoSolicitud) return;
    setEnviandoSolicitud(true);

    try {
      const response = await fetch("/api/bodas-contacto", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formulario,
          idioma: idiomaPagina,
          metodoContacto: "email",
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || (idiomaPagina === "en"
          ? "We couldn't send your inquiry. Please try again."
          : "No fue posible enviar su solicitud. Inténtelo de nuevo."));
      }

      alert(idiomaPagina === "en"
        ? "Thank you! Your wedding inquiry was sent. A confirmation email has been sent to you."
        : "¡Gracias! Su solicitud de boda fue enviada. Recibirá un correo de confirmación.");
    } catch (error) {
      alert(error?.message || (idiomaPagina === "en"
        ? "An error occurred while sending. Please try again."
        : "Ocurrió un error al enviar. Inténtelo nuevamente."));
    } finally {
      setEnviandoSolicitud(false);
    }
  };

  const abrirFormulario = () => {
    setMostrarFormulario(true);
  };

  const cerrarFormulario = () => {
    setMostrarFormulario(false);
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
          content="Flotilla y coordinación de transporte para bodas y eventos en San Miguel de Allende: movilidad de invitados, pareja y conexiones entre hoteles y venue con Transportes MX."
        />

        <meta
          name="keywords"
          content="transporte bodas destino, transporte bodas San Miguel de Allende, wedding transportation, transporte invitados boda"
        />

        <meta
          property="og:title"
          content="Bodas Destino | Transportes MX"
        />

        <meta
          property="og:description"
          content="Coordinación de transporte para bodas destino y celebraciones especiales."
        />

        <meta property="og:type" content="website" />
      </Head>

      {/* Indicador de lectura multicolor, colocado debajo del menú superior. */}
      <div
        className="pointer-events-none fixed left-0 right-0 top-[70px] z-[9998] h-[6px] overflow-hidden sm:top-[74px]"
        role="progressbar"
        aria-label={idiomaPagina === "en" ? "Page reading progress" : "Progreso de lectura de la página"}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progresoPagina)}
      >
        <div
          className="h-full origin-left transition-[width] duration-100 ease-out"
          style={{
            width: `${progresoPagina}%`,
            background: "linear-gradient(90deg, #16a34a 0%, #84cc16 24%, #facc15 52%, #f59e0b 74%, #ef4444 100%)",
            boxShadow: "0 0 7px rgba(250, 204, 21, 0.45)",
          }}
        />
      </div>

      <main className="bg-white text-neutral-900">
        {/* HERO PRINCIPAL */}
        <section className="relative flex min-h-[620px] items-center overflow-hidden bg-neutral-950">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-100"
            style={{
              backgroundImage: "url('/bodas/seccion-servicios-banner.jpg')",
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/10" />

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
                  type="button"
                  onClick={abrirFormulario}
                  className="rounded-sm bg-yellow-500 px-7 py-4 font-semibold text-black transition hover:bg-yellow-400"
                >
                  {t.cotizar}
                </button>


              </div>
            </div>
          </div>
        </section>

        {/* BANDA: ASÍ ORGANIZAMOS SU TRANSPORTE. Sección independiente con separación del hero. */}
        <section
          aria-label={idiomaPagina === "en" ? "How we organize your transportation" : "Así organizamos su transporte"}
          className="bg-white px-4 py-8 md:px-8 md:py-12"
        >
          <div className="mx-auto max-w-7xl">
            <div className="grid items-center gap-7 border-y-[5px] border-[#f5f1e9] bg-[#242322] px-5 py-7 text-white shadow-sm sm:px-8 md:grid-cols-[minmax(230px,0.9fr)_2.7fr] md:gap-8 md:px-10 md:py-8">
              <div className="relative md:border-r-2 md:border-[#b58a35] md:pr-8">
                <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#e4c36b] sm:text-xs">
                  {idiomaPagina === "en" ? "THIS IS HOW WE ORGANIZE YOUR TRANSPORT" : "ASÍ ORGANIZAMOS SU TRANSPORTE"}
                </p>
                <h2 className="font-serif text-2xl leading-tight text-white sm:text-3xl">
                  {idiomaPagina === "en" ? "A simple process, without complications" : "Un proceso simple y sin complicaciones"}
                </h2>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
                {[
                  {
                    icon: <FaClipboardList />,
                    title: idiomaPagina === "en" ? "Request your quote" : "Solicite su cotización",
                    description: idiomaPagina === "en" ? "Tell us your event date and the transportation details you need." : "Cuéntenos la fecha y los detalles de transporte de su evento.",
                  },
                  {
                    icon: <FaCalendarAlt />,
                    title: idiomaPagina === "en" ? "Share the details" : "Comparta los detalles",
                    description: idiomaPagina === "en" ? "Date, venue, guest count and the services you require." : "Fecha, venue, número de invitados y servicios requeridos.",
                  },
                  {
                    icon: <FaBus />,
                    title: idiomaPagina === "en" ? "We coordinate logistics" : "Coordinamos su logística",
                    description: idiomaPagina === "en" ? "We assign vehicles, routes and schedules to your needs." : "Asignamos unidades, rutas y horarios según sus necesidades.",
                  },
                  {
                    icon: <FaGlassCheers />,
                    title: idiomaPagina === "en" ? "Enjoy your wedding" : "Disfrute su boda",
                    description: idiomaPagina === "en" ? "We handle the transportation so you can focus on celebrating." : "Nos ocupamos del transporte para que usted se concentre en celebrar.",
                  },
                ].map((paso, index) => (
                  <div key={index} className="relative flex flex-col items-center text-center">
                    <div className="mb-2 flex w-full items-center justify-center gap-3 sm:justify-start lg:justify-center">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d6ad4c] font-serif text-lg font-bold text-[#252321] shadow-sm">
                        {index + 1}
                      </span>
                      <span className="text-2xl text-white sm:text-[28px]" aria-hidden="true">
                        {paso.icon}
                      </span>
                    </div>
                    <h3 className="max-w-[190px] text-sm font-semibold leading-tight text-white sm:text-base">
                      {paso.title}
                    </h3>
                    <p className="mt-2 max-w-[220px] text-xs leading-5 text-[#e6e2dc] sm:text-[13px]">
                      {paso.description}
                    </p>
                    {index < 3 && (
                      <span className="absolute -right-2 top-3 hidden -translate-y-1/2 text-xl text-[#d6ad4c] lg:block" aria-hidden="true">
                        <FaChevronRight />
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-4 pb-12 md:px-8 md:pb-16">
          <div className="mx-auto max-w-7xl">
            {/* SEGUNDA IMAGEN + TEXTO. Imagen de referencia para colocar después:
                public/bodas/seccion-historia-imagen.jpg */}
            <div className="mt-8 grid overflow-hidden border border-[#e7ddce] bg-white shadow-sm md:mt-12 md:grid-cols-2">
              <div className="relative min-h-[220px] overflow-hidden bg-white md:min-h-[340px]">
                <img
                  src="/bodas/seccion-historia-imagen.jpg"
                  alt={idiomaPagina === "en" ? "Young newlyweds celebrating with a decorated burro and a traditional mojiganga in a colonial street" : "Novios celebrando con un burrito adornado y una mojiganga en una calle colonial"}
                  width={1920}
                  height={1080}
                  className="absolute inset-0 block h-full min-h-[220px] w-full object-cover md:min-h-[340px]"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="flex flex-col justify-center p-7 md:p-12">
                <p className="mb-3 text-[10px] font-bold tracking-[0.28em] text-[#a77b27]">
                  {idiomaPagina === "en" ? "TRANSPORTES MX · DESTINATION WEDDINGS" : "TRANSPORTES MX · BODAS DESTINO"}
                </p>
                <h2 className="font-serif text-2xl leading-tight text-neutral-900 md:text-4xl">
                  {idiomaPagina === "en" ? "Every guest deserves a beautiful journey" : "Cada invitado merece un traslado especial"}
                </h2>
                <p className="mt-4 text-sm leading-7 text-neutral-600 md:text-base">
                  {idiomaPagina === "en"
                    ? "We take care of the transportation details so you can enjoy every moment of your celebration. From airport arrivals to hotel, venue and return transfers, our team coordinates each route with care."
                    : "Nos encargamos de los detalles del transporte para que disfrutes cada momento de tu celebración. Desde la llegada al aeropuerto hasta los traslados al hotel, venue y regresos, nuestro equipo coordina cada recorrido con atención."}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* NUEVA SECCIÓN EDITORIAL — IMAGEN A LA DERECHA. 
            Imagen lista para insertar: public/bodas/seccion-celebracion-invitados.jpg
            El texto definitivo se agregará cuando lo proporciones. */}
        <section className="bg-white px-4 pb-12 md:px-8 md:pb-16">
          <div className="mx-auto max-w-7xl">
            <div className="mt-8 grid overflow-hidden border border-[#e7ddce] bg-white shadow-sm md:mt-12 md:grid-cols-2">
              <div className="flex flex-col justify-center p-7 md:p-12">
                <p className="mb-3 text-[10px] font-bold tracking-[0.28em] text-[#a77b27]">
                  {idiomaPagina === "en" ? "TRANSPORTES MX · DESTINATION WEDDINGS" : "TRANSPORTES MX · BODAS DESTINO"}
                </p>
                <h2 className="font-serif text-2xl leading-tight text-neutral-900 md:text-4xl">
                  {idiomaPagina === "en" ? "The art of celebrating, we take care of the journey" : "El arte de celebrar, nosotros nos encargamos del camino"}
                </h2>
                <p className="mt-4 text-sm leading-7 text-neutral-600 md:text-base">
                  {idiomaPagina === "en"
                    ? "Every wedding deserves logistics worthy of its story. At Transportes MX, we coordinate transportation for guests, family, and loved ones with comfortable vehicles, personalized attention, and organized routes, so every arrival and return becomes part of an unforgettable celebration."
                    : "Cada boda merece una logística a la altura de su historia. En Transportes MX coordinamos el traslado de invitados, familiares y seres queridos con unidades cómodas, atención personalizada y recorridos organizados, para que cada llegada y cada regreso formen parte de una celebración inolvidable."}
                </p>
              </div>
              <div className="relative min-h-[220px] overflow-hidden bg-white md:min-h-[340px]">
                <img
                  src="/bodas/seccion-celebracion-invitados.jpg"
                  alt={idiomaPagina === "en" ? "Wedding guest transportation section image" : "Imagen de la sección de traslado de invitados"}
                  width={1920}
                  height={1080}
                  className="absolute inset-0 block h-full min-h-[220px] w-full object-cover md:min-h-[340px]"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                />
              </div>
            </div>
          </div>
        </section>


        {/* NUEVA SECCIÓN EDITORIAL BODAS DESTINO — fotos para insertar manualmente */}
        <section className="bg-white px-4 py-12 md:px-8 md:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 grid gap-4 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="mb-2 text-[10px] font-bold tracking-[0.28em] text-yellow-700">
                  TRANSPORTES MX · BODAS DESTINO
                </p>
                <h2 className="max-w-3xl font-serif text-3xl font-normal leading-tight text-neutral-900 md:text-4xl">
                  Desde pequeños grupos hasta más de 500 invitados
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-neutral-600">
                  Cada celebración merece una logística cuidada, un transporte
                  cómodo y una experiencia extraordinaria para sus invitados.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-12">
              {/* Imagen manual: public/bodas/bloque-01.jpg */}
              <article className="group overflow-hidden rounded-sm border border-[#e7ddce] bg-white lg:col-span-7">
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                  <img src="/bodas/bloque-01.jpg" alt="Transporte para bodas destino" className="absolute inset-0 h-full w-full object-cover object-center scale-[1.04]" loading="lazy" decoding="async" />
                </div>
                <div className="p-4 md:p-5">
                  <h3 className="font-serif text-xl leading-snug text-neutral-900">El día más especial merece un transporte extraordinario</h3>
                  <p className="mt-2 text-xs leading-5 text-neutral-600">Vehículos elegantes y cómodos para acompañar cada momento de tu celebración.</p>
                </div>
              </article>

              {/* Imagen manual: public/bodas/bloque-02.jpg */}
              <article className="overflow-hidden rounded-sm border border-[#e7ddce] bg-white lg:col-span-5">
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                  <img src="/bodas/bloque-02.jpg" alt="Traslado de invitados desde el aeropuerto" className="absolute inset-0 h-full w-full object-cover object-center scale-[1.04]" loading="lazy" decoding="async" />
                </div>
                <div className="p-4 md:p-5">
                  <h3 className="font-serif text-xl leading-snug text-neutral-900">Traslado del aeropuerto para tus invitados</h3>
                  <p className="mt-2 text-xs leading-5 text-neutral-600">Recibimos a tus invitados desde su llegada al aeropuerto y coordinamos su traslado hasta el hotel, alojamiento o destino de celebración. Organizamos cada recorrido con atención a los horarios de vuelo, para que comiencen a disfrutar de tu boda desde el primer momento.</p>
                </div>
              </article>

              {/* Imagen manual: public/bodas/bloque-03.jpg */}
              <article className="overflow-hidden rounded-sm border border-[#e7ddce] bg-white lg:col-span-4">
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                  <img src="/bodas/bloque-03.jpg" alt="Boda en San Miguel de Allende" className="absolute inset-0 h-full w-full object-cover object-center scale-[1.04]" loading="lazy" decoding="async" />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg leading-snug text-neutral-900">San Miguel de Allende, el escenario de tu historia</h3>
                  <p className="mt-2 text-xs leading-5 text-neutral-600">Un destino encantador para celebrar el comienzo de una nueva historia.</p>
                </div>
              </article>

              {/* Imagen manual: public/bodas/bloque-04.jpg */}
              <article className="overflow-hidden rounded-sm border border-[#e7ddce] bg-white lg:col-span-4">
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                  <img src="/bodas/bloque-04.jpg" alt="Traslado de invitados para una celebración" className="absolute inset-0 h-full w-full object-cover object-center scale-[1.04]" loading="lazy" decoding="async" />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg leading-snug text-neutral-900">Cada momento, cada destino, una experiencia inolvidable</h3>
                  <p className="mt-2 text-xs leading-5 text-neutral-600">Del aeropuerto al último traslado de la noche, cuidamos cada recorrido.</p>
                </div>
              </article>

              {/* Imagen manual: public/bodas/bloque-05.jpg */}
              <article className="overflow-hidden rounded-sm border border-[#e7ddce] bg-white lg:col-span-4">
                <div className="relative aspect-video w-full overflow-hidden bg-neutral-100">
                  <img src="/bodas/bloque-05.jpg" alt="Coordinación de transporte para bodas" className="absolute inset-0 h-full w-full object-cover object-center scale-[1.04]" loading="lazy" decoding="async" />
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg leading-snug text-neutral-900">Un equipo, muchas rutas y una celebración perfecta</h3>
                  <p className="mt-2 text-xs leading-5 text-neutral-600">Planificamos unidades, horarios y recorridos de acuerdo con tu evento.</p>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* ANIMACIÓN DE FLOTILLA: Sprinters blancas recorriendo la banda */}
        <section
          aria-label={idiomaPagina === "en" ? "White Sprinter vans in motion" : "Sprinters blancas de Transportes MX en movimiento"}
          className="bodas-sprinter-band relative my-2 overflow-hidden bg-transparent sm:my-3 md:my-4"
        >
          <div className="bodas-sprinter-track" aria-hidden="true">
            {[0, 1].map((group) => (
              <div className="bodas-sprinter-group" key={group}>
                {Array.from({ length: 14 }, (_, van) => van).map((van) => (
                  <img
                    key={van}
                    src="/bodas/sprinter-blanca-animada.png"
                    alt=""
                    width="593"
                    height="330"
                    className="bodas-sprinter-vehicle"
                    loading="lazy"
                    decoding="async"
                  />
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* RECOMENDACIONES PARA BODAS DESTINO
            Fotografías verticales para insertar:
            1) public/bodas/recomendaciones-hospedaje.jpg
            2) public/bodas/wedding-planners-recomendados.jpg
            Esta sección se mantiene independiente y no modifica los componentes existentes. */}
        <section className="bg-white px-5 py-10 md:px-10 md:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="mb-9 text-center md:mb-12">
              <p className="mb-3 text-xs font-semibold tracking-[0.28em] text-yellow-600">
                {idiomaPagina === "en" ? "TRANSPORTES MX · WEDDING PLANNING GUIDE" : "TRANSPORTES MX · GUÍA PARA SU BODA"}
              </p>
              <h2 className="font-serif text-3xl font-normal leading-tight text-neutral-900 md:text-4xl">
                {idiomaPagina === "en" ? "Recommendations for a well-organized celebration" : "Recomendaciones para una celebración bien organizada"}
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-neutral-600 md:text-base">
                {idiomaPagina === "en"
                  ? "Helpful considerations to make planning and guest transportation in San Miguel de Allende easier."
                  : "Aspectos importantes que pueden facilitar la planeación y los traslados de sus invitados en San Miguel de Allende."}
              </p>
            </div>

            {/* ARTÍCULO 1: imagen vertical a la izquierda y texto a la derecha. */}
            <article className="mb-7 grid overflow-hidden border border-[#e7ddce] bg-white shadow-sm md:grid-cols-[minmax(260px,0.78fr)_minmax(0,1.22fr)]">
              <div className="relative aspect-[3/4] min-h-[340px] overflow-hidden bg-neutral-100 sm:min-h-[420px] md:aspect-auto md:min-h-[500px]">
                <img
                  src="/bodas/recomendaciones-hospedaje.jpg"
                  alt={idiomaPagina === "en" ? "Hotel accommodation in San Miguel de Allende for wedding guests" : "Hospedaje en San Miguel de Allende para invitados de boda"}
                  width={900}
                  height={1200}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8 md:p-10 lg:p-12">
                <p className="mb-3 text-[10px] font-bold tracking-[0.28em] text-[#a77b27]">
                  {idiomaPagina === "en" ? "PLANNING & LOGISTICS · DESTINATION WEDDINGS" : "PLANEACIÓN Y LOGÍSTICA · BODAS DESTINO"}
                </p>
                <h3 className="font-serif text-2xl leading-tight text-neutral-900 md:text-3xl">
                  {idiomaPagina === "en" ? "Choosing the right accommodation makes event logistics easier" : "El hospedaje adecuado facilita la logística de su celebración"}
                </h3>
                <p className="mt-2 text-sm font-medium leading-6 text-neutral-700 md:text-base">
                  {idiomaPagina === "en" ? "Capacity, convenient access and suitable passenger pick-up areas make a difference." : "La capacidad, los accesos y las áreas adecuadas para el ascenso y descenso de pasajeros hacen la diferencia."}
                </p>
                <div className="mt-4 space-y-4 text-sm leading-7 text-neutral-600 md:text-base">
                  {idiomaPagina === "en" ? (
                    <>
                      <p>We recommend choosing hotels or accommodations with enough capacity for a good portion of your guests, making group coordination and transportation arrangements easier.</p>
                      <p>San Miguel de Allende is a relatively small city, so distances between hotels and event venues are generally manageable. However, vehicle access and designated passenger pick-up and drop-off areas should be considered carefully.</p>
                      <p>In the historic center, narrow streets, limited hotel facilities and restrictions on stopping or parking can make transfers more challenging. We therefore recommend prioritizing properties with suitable vehicle access and passenger areas for comfortable, safe and well-organized transportation.</p>
                    </>
                  ) : (
                    <>
                      <p>Recomendamos elegir hoteles o alojamientos con capacidad suficiente para recibir a una buena parte de sus invitados, facilitando así la organización y coordinación de los traslados.</p>
                      <p>San Miguel de Allende es una ciudad relativamente pequeña, por lo que las distancias entre hoteles y lugares de celebración generalmente no representan un problema. Sin embargo, es importante considerar los accesos para vehículos y las áreas destinadas al ascenso y descenso de pasajeros.</p>
                      <p>En la zona centro existen calles estrechas, hoteles con espacios reducidos y restricciones para detenerse o estacionarse. Por ello, recomendamos priorizar establecimientos con accesos adecuados que permitan realizar los traslados de manera cómoda, segura y organizada.</p>
                    </>
                  )}
                </div>
              </div>
            </article>

            {/* ARTÍCULO 2: misma distribución visual, con fotografía vertical a la izquierda. */}
            <article className="grid overflow-hidden border border-[#e7ddce] bg-white shadow-sm md:grid-cols-[minmax(260px,0.78fr)_minmax(0,1.22fr)]">
              <div className="relative aspect-[3/4] min-h-[340px] overflow-hidden bg-neutral-100 sm:min-h-[420px] md:aspect-auto md:min-h-[500px]">
                <img
                  src="/bodas/wedding-planners-recomendados.jpg"
                  alt={idiomaPagina === "en" ? "Wedding planner coordinating a destination wedding in San Miguel de Allende" : "Wedding planner coordinando una boda destino en San Miguel de Allende"}
                  width={900}
                  height={1200}
                  className="absolute inset-0 h-full w-full object-cover object-center"
                  loading="lazy"
                  decoding="async"
                  onError={(event) => { event.currentTarget.style.display = "none"; }}
                />
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8 md:p-10 lg:p-12">
                <p className="mb-3 text-[10px] font-bold tracking-[0.28em] text-[#a77b27]">
                  {idiomaPagina === "en" ? "EXPERIENCE & PROFESSIONALISM · DESTINATION WEDDINGS" : "EXPERIENCIA Y PROFESIONALISMO · BODAS DESTINO"}
                </p>
                <h3 className="font-serif text-2xl leading-tight text-neutral-900 md:text-3xl">
                  {idiomaPagina === "en" ? "Professionals who help make every celebration extraordinary" : "Profesionales que hacen de cada celebración una experiencia extraordinaria"}
                </h3>
                <p className="mt-2 text-sm font-medium leading-6 text-neutral-700 md:text-base">
                  {idiomaPagina === "en" ? "Recommendations supported by experience, dedication and professional work." : "Recomendaciones respaldadas por años de experiencia y trabajo profesional."}
                </p>
                <div className="mt-4 space-y-4 text-sm leading-7 text-neutral-600 md:text-base">
                  {idiomaPagina === "en" ? (
                    <>
                      <p>At Transportes MX, we know that a wedding calls for reliable, professional suppliers who understand the importance of every detail. Throughout our work in San Miguel de Allende, we have met and collaborated with specialists in the wedding industry.</p>
                      <p>We can share references for wedding planners who, through years of experience, professionalism, dedication and commitment, have built a strong reputation.</p>
                      <p>Our recommendations are based on our experience and knowledge of the industry, and on the confidence we have in professionals we have come to know. Our aim is to help you find trusted specialists who can contribute to a successful celebration.</p>
                    </>
                  ) : (
                    <>
                      <p>En Transportes MX sabemos que una boda requiere proveedores profesionales y confiables. A lo largo de nuestra trayectoria en San Miguel de Allende hemos conocido y colaborado con distintos especialistas del sector.</p>
                      <p>Por ello, contamos con referencias de wedding planners que, gracias a sus años de experiencia, profesionalismo, dedicación y compromiso, han construido una sólida reputación en la industria.</p>
                      <p>Compartimos estas recomendaciones con base en nuestra experiencia y conocimiento del sector, buscando acercarle profesionales de confianza que contribuyan al éxito de su celebración.</p>
                    </>
                  )}
                </div>
              </div>
            </article>
          </div>
        </section>

        {/* FLOTILLA: fotografía a la izquierda y ficha del vehículo a la derecha */}
        <section className="bg-white px-5 pt-6 pb-12 md:px-10 md:pt-8 md:pb-16">
          <div className="mx-auto max-w-7xl">
            <div className="mb-10 text-center">
              <p className="mb-3 text-xs font-semibold tracking-[0.28em] text-yellow-600">
                TRANSPORTES MX
              </p>
              <h2 className="text-3xl font-light text-neutral-900 md:text-4xl">
                {idiomaPagina === "en" ? "Our event fleet" : "Nuestra flotilla para eventos"}
              </h2>
              <p className="mt-1.5 text-sm text-neutral-600">
                {idiomaPagina === "en" ? "Comfortable vehicles for your celebration" : "Vehículos cómodos para cada celebración"}
              </p>
            </div>

            <div className="grid items-stretch gap-5 lg:grid-cols-3">
              {flotilla.map((vehiculo, indice) => (
                <article
                  key={vehiculo.nombre}
                  className="flex min-w-0 flex-row overflow-hidden border border-neutral-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-yellow-500 hover:shadow-lg min-h-[420px]"
                >
                  {/* La fotografía llena el panel, sin márgenes grises ni bandas vacías. */}
                  <div className="relative flex w-[52%] min-w-0 flex-col border-r border-neutral-200 bg-neutral-100 p-0 min-h-[420px]">
                    <div className="relative flex-1 min-h-[360px] w-full overflow-hidden bg-neutral-100">
                      {(() => {
                        const rutaFotoActual = fotosFlotilla[indice][fotosVehiculos[indice]];
                        const claveFoto = `${indice}:${rutaFotoActual}`;
                        const fotoNoDisponible = Boolean(fotosNoDisponibles[claveFoto]);
                        return (
                          <>
                            <img
                              key={rutaFotoActual}
                              src={rutaFotoActual}
                              alt={`${vehiculo.nombre} — fotografía ${fotosVehiculos[indice] + 1}`}
                              className={`absolute inset-0 block h-full w-full object-cover object-center ${fotoNoDisponible ? "hidden" : ""}`}
                              style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
                              loading="lazy"
                              data-ruta-original={rutaFotoActual}
                              data-intento-foto="0"
                              onError={(e) => {
                                const imagen = e.currentTarget;
                                const rutaOriginal = imagen.dataset.rutaOriginal || rutaFotoActual;
                                const intentoActual = Number(imagen.dataset.intentoFoto || "0");
                                const rutasAlternativas = variantesRutaFoto(rutaOriginal);

                                if (intentoActual + 1 < rutasAlternativas.length) {
                                  imagen.dataset.intentoFoto = String(intentoActual + 1);
                                  imagen.src = `${rutasAlternativas[intentoActual + 1]}?img-retry=${intentoActual + 1}`;
                                  return;
                                }

                                imagen.onerror = null;
                                setFotosNoDisponibles((actuales) => ({
                                  ...actuales,
                                  [claveFoto]: true,
                                }));
                              }}
                            />
                            <div
                              data-photo-fallback
                              className={`absolute inset-0 flex-col items-center justify-center bg-neutral-50 text-center ${fotoNoDisponible ? "flex" : "hidden"}`}
                            >
                        <FaImage className="mb-2 text-2xl text-neutral-300 sm:text-3xl" />
                        <span className="text-xs sm:text-sm text-neutral-500">
                          {idiomaPagina === "en" ? "Photo unavailable" : "Foto no disponible"}
                        </span>
                      </div>
                          </>
                        );
                      })()}
                    </div>
                    <div className="mt-2 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => cambiarFotoVehiculo(indice, -1)}
                        aria-label={idiomaPagina === "en" ? "Previous photo" : "Foto anterior"}
                        className="flex h-8 w-8 shrink-0 items-center justify-center border border-neutral-300 bg-white text-neutral-800 transition hover:border-yellow-500 hover:bg-yellow-500 hover:text-black"
                      >
                        <FaChevronLeft className="text-xs" />
                      </button>
                      <button
                        type="button"
                        onClick={() => cambiarFotoVehiculo(indice, 1)}
                        aria-label={idiomaPagina === "en" ? "Next photo" : "Foto siguiente"}
                        className="flex h-8 w-8 shrink-0 items-center justify-center border border-neutral-300 bg-white text-neutral-800 transition hover:border-yellow-500 hover:bg-yellow-500 hover:text-black"
                      >
                        <FaChevronRight className="text-xs" />
                      </button>
                    </div>
                  </div>

                  {/* La información permanece a la derecha de la fotografía */}
                  <div className="flex min-w-0 flex-1 flex-col justify-center p-2.5 sm:p-3">
                    <h3 className="break-words text-sm font-semibold leading-snug text-neutral-900 sm:text-base lg:text-lg">
                      {vehiculo.nombre}
                    </h3>
                    <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-yellow-700 sm:text-sm">
                      <FaUsers className="shrink-0" />
                      {vehiculo.capacidad}
                    </p>
                    <p className="mt-2.5 text-xs leading-5 text-neutral-700 sm:text-sm sm:leading-5">
                      {vehiculo.descripcion}
                    </p>
                    <ul className="mt-3 space-y-1.5">
                      {vehiculo.detalles.map((detalle) => (
                        <li key={detalle} className="flex items-start gap-1.5 text-xs leading-5 text-neutral-800 sm:text-sm sm:leading-5">
                          <FaCheckCircle className="mt-0.5 shrink-0 text-yellow-600" />
                          <span>{detalle}</span>
                        </li>
                      ))}
                    </ul>

                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* GALERÍA COVER FLOW: centro grande, laterales traslapados y reflejo */}
        <section
          className="group/galeria overflow-hidden border-y border-neutral-200 bg-neutral-950 px-3 py-14 text-white transition-colors duration-500 hover:border-yellow-500/80 sm:px-5 md:px-10 md:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <header className="mb-8 text-center md:mb-10">
              <p className="mb-3 text-xs font-semibold tracking-[0.28em] text-yellow-400">
                TRANSPORTES MX
              </p>
              <h2 className="text-3xl font-light md:text-4xl">
                {idiomaPagina === "en" ? "Gallery" : "Galería"}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-neutral-300">
                {idiomaPagina === "en"
                  ? "Real photographs of our vehicles and wedding transportation services."
                  : "Fotografías reales de nuestros vehículos y servicios de transporte para bodas."}
              </p>
              <div className="mx-auto mt-5 h-px w-16 bg-yellow-500/70 transition-all duration-500 group-hover/galeria:w-32" />
            </header>

            {galeriaError && (
              <p role="status" className="mb-5 text-center text-sm text-amber-300">
                {galeriaError}
              </p>
            )}

            {galeriaVehiculos.length > 0 ? (
              <>
                <div
                  className="relative mx-auto h-[560px] w-full max-w-7xl touch-pan-y select-none sm:h-[650px] md:h-[760px] lg:h-[800px] cursor-grab active:cursor-grabbing"
                  style={{ touchAction: "pan-y", userSelect: "none" }}
                  onDragStart={(e) => e.preventDefault()}
                  onPointerDown={(e) => {
                    if (e.pointerType === "mouse" && e.button !== 0) return;
                    galeriaArrastre.current = {
                      xInicial: e.clientX,
                      pointerId: e.pointerId,
                      indiceInicial: fotoGaleriaActiva,
                      progreso: 0,
                    };
                    galeriaSeArrastro.current = false;
                    setGaleriaPausada(true);
                    e.currentTarget.setPointerCapture?.(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    const drag = galeriaArrastre.current;
                    if (!drag || drag.pointerId !== e.pointerId) return;
                    drag.progreso = Math.max(
                      -Math.floor(Math.min(11, galeriaVehiculos.length) / 2),
                      Math.min(
                        Math.floor(Math.min(11, galeriaVehiculos.length) / 2),
                        (drag.xInicial - e.clientX) / 150
                      )
                    );
                    if (Math.abs(e.clientX - drag.xInicial) > 5) galeriaSeArrastro.current = true;
                    setGaleriaDeslizamiento(drag.progreso);
                  }}
                  onPointerUp={(e) => {
                    const drag = galeriaArrastre.current;
                    if (drag && drag.pointerId === e.pointerId) {
                      const pasos = Math.round(drag.progreso);
                      setFotoGaleriaActiva((drag.indiceInicial + pasos + galeriaVehiculos.length * 20) % galeriaVehiculos.length);
                    }
                    setGaleriaDeslizamiento(0);
                    galeriaArrastre.current = null;
                    setGaleriaPausada(false);
                    window.setTimeout(() => { galeriaSeArrastro.current = false; }, 220);
                  }}
                  onPointerCancel={() => {
                    setGaleriaDeslizamiento(0);
                    galeriaArrastre.current = null;
                    setGaleriaPausada(false);
                    window.setTimeout(() => { galeriaSeArrastro.current = false; }, 220);
                  }}
                >
                  {Array.from(
                    { length: Math.min(11, galeriaVehiculos.length) },
                    (_, i) => i - Math.floor(Math.min(11, galeriaVehiculos.length) / 2)
                  ).map((offset) => {
                    const total = galeriaVehiculos.length;
                    const indice =
                      ((fotoGaleriaActiva + offset) % total + total) % total;
                    const foto = galeriaVehiculos[indice];
                    const posicion = offset - galeriaDeslizamiento;
                    const distancia = Math.abs(posicion);
                    const principal = distancia < 0.2;
                    // Todas las tarjetas comparten la misma proporción y dimensiones base.
                    // El Cover Flow modifica únicamente la escala visual según su posición.
                    const proporcion = 16 / 10;
                    const ancho = "min(68vw, 820px)";
                    const desplazamiento = posicion * (distancia < 1.5 ? 17 : 14.5);

                    const src = imagenesConvertidas[foto.name] ||
                      (!/\.(heic|heif)$/i.test(foto.name) ? foto.src : "");

                    return (
                      <button
                        key={`${foto.name}-${offset}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (galeriaSeArrastro.current) return;
                          if (principal) {
                            setFotoGaleriaActiva(indice);
                            setFotoGaleriaAmpliada(true);
                            setGaleriaPausada(true);
                          } else {
                            setFotoGaleriaActiva(indice);
                            setGaleriaPausada(false);
                          }
                        }}
                        aria-label={
                          idiomaPagina === "en"
                            ? `Show photo ${indice + 1} in the center`
                            : `Mostrar fotografía ${indice + 1} al centro`
                        }
                        className={`absolute left-1/2 top-[34%] ${galeriaArrastre.current ? "transition-none" : "transition-all duration-500 ease-[cubic-bezier(.2,.75,.25,1)]"} ${
                          principal
                            ? "z-40 -translate-x-1/2 -translate-y-1/2"
                            : `-translate-x-1/2 -translate-y-1/2 hover:z-50 hover:opacity-100`
                        }`}
                        style={{
                          width: ancho,
                          height: "auto",
                          aspectRatio: String(proporcion),
                          maxHeight: "none",
                          maxWidth: ancho,
                          left: principal
                            ? "50%"
                            : `calc(50% + ${desplazamiento}%)`,
                          zIndex: Math.round(60 - distancia * 10),
                          opacity: Math.max(0.18, 1 - distancia * 0.19),
                          transform: `translate(-50%, -50%) perspective(1000px) rotateY(${posicion * -13}deg) scale(${Math.max(0.42, 1 - distancia * 0.13)})`,
                        }}
                      >
                        <span className={`relative block h-full w-full ${principal ? "overflow-visible" : "overflow-visible"}`}>
                          {/* Fotografía original */}
                          <span className="relative z-10 block h-full w-full overflow-visible bg-transparent">
                            {src ? (
                              <img
                                src={src}
                                alt={foto.alt || foto.name || ""}
                                className="block h-full w-full bg-transparent object-contain"
                                loading={principal ? "eager" : "lazy"}
                                draggable={false}
                              />
                            ) : (
                              <span className="flex h-full w-full flex-col items-center justify-center gap-2 bg-transparent p-2 text-center">
                                <FaImage className="text-2xl text-yellow-400" />
                                <span className="text-xs text-neutral-400">
                                  {idiomaPagina === "en" ? "Photo" : "Fotografía"}
                                </span>
                              </span>
                            )}
                          </span>

                          {/* Reflejo debajo de cada fotografía */}
                          {src && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute left-0 block h-[26%] w-full overflow-hidden opacity-30"
                              style={{ top: "calc(100% + 7px)", transform: "translateZ(0)", transformOrigin: "center top" }}
                            >
                              <img
                                src={src}
                                alt=""
                                className="block h-full w-full object-contain"
                                style={{ transform: "scaleY(-1)", transformOrigin: "center top", opacity: 0.58, filter: "blur(0.25px)" }}
                                draggable={false}
                              />
                              <span className="absolute inset-0 bg-gradient-to-b from-neutral-950/10 via-neutral-950/70 to-neutral-950" />
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}

                  {/* Controles laterales, centrados junto al carrusel */}
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFotoGaleriaActiva((actual) =>
                        (actual - 1 + galeriaVehiculos.length) % galeriaVehiculos.length
                      );
                      setGaleriaPausada(false);
                    }}
                    aria-label={idiomaPagina === "en" ? "Previous photo" : "Foto anterior"}
                    className="absolute left-0 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-yellow-500/80 bg-black/90 text-white shadow-lg transition hover:bg-yellow-500 hover:text-black sm:left-1 sm:h-12 sm:w-12 md:left-2"
                  >
                    <FaChevronLeft />
                  </button>
                  <button
                    type="button"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFotoGaleriaActiva((actual) =>
                        (actual + 1) % galeriaVehiculos.length
                      );
                      setGaleriaPausada(false);
                    }}
                    aria-label={idiomaPagina === "en" ? "Next photo" : "Foto siguiente"}
                    className="absolute right-0 top-1/2 z-50 flex h-11 w-11 -translate-y-1/2 items-center justify-center border border-yellow-500/80 bg-black/90 text-white shadow-lg transition hover:bg-yellow-500 hover:text-black sm:right-1 sm:h-12 sm:w-12 md:right-2"
                  >
                    <FaChevronRight />
                  </button>
                </div>
                <p className="mt-3 text-center text-xs text-neutral-500">
                  {idiomaPagina === "en"
                    ? "Select a side photo or use the arrows. The gallery advances automatically every 3 seconds."
                    : "Selecciona una fotografía lateral o utiliza las flechas. La galería avanza automáticamente cada 3 segundos."}
                </p>
              </>
            ) : (
              <div className="flex min-h-64 items-center justify-center border border-dashed border-white/25 text-center">
                <p className="text-neutral-400">
                  {idiomaPagina === "en"
                    ? "Upload photos to public/galeria-bodas. They are detected automatically."
                    : "Sube fotografías a public/galeria-bodas. Se detectan automáticamente."}
                </p>
              </div>
            )}
          </div>

          {/* Visor de fotografía a pantalla completa */}
          {fotoGaleriaAmpliada && galeriaVehiculos[fotoGaleriaActiva] && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label={idiomaPagina === "en" ? "Full-size photo" : "Fotografía ampliada"}
              className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-3 sm:p-6"
              onClick={() => {
                setFotoGaleriaAmpliada(false);
                setGaleriaPausada(false);
              }}
            >
              <button
                type="button"
                aria-label={idiomaPagina === "en" ? "Close photo" : "Cerrar fotografía"}
                onClick={(e) => {
                  e.stopPropagation();
                  setFotoGaleriaAmpliada(false);
                  setGaleriaPausada(false);
                }}
                className="absolute right-4 top-4 z-[10000] flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-black/70 text-3xl text-white transition hover:bg-white hover:text-black"
              >
                ×
              </button>
              <img
                src={
                  imagenesConvertidas[galeriaVehiculos[fotoGaleriaActiva].name] ||
                  galeriaVehiculos[fotoGaleriaActiva].src
                }
                alt={
                  galeriaVehiculos[fotoGaleriaActiva].alt ||
                  galeriaVehiculos[fotoGaleriaActiva].name ||
                  ""
                }
                className="max-h-[92vh] max-w-[96vw] object-contain"
                onClick={(e) => e.stopPropagation()}
                draggable={false}
              />
            </div>
          )}
        </section>

        {/* Tarjetas SERVICIOS eliminadas a petición; el resto del contenido se conserva. */}

        {/* WEDDING PLANNERS */}
        <section className="bg-neutral-950 px-6 py-20 text-white md:px-12">
          <div className="mx-auto grid max-w-7xl items-center gap-12 md:grid-cols-2">
            <div>
              <p className="mb-4 text-sm tracking-[0.25em] text-yellow-400">
                {t.plannerEtiqueta}
              </p>

              <h2 className="text-3xl font-light leading-tight md:text-4xl">
                {t.plannerTitulo}
              </h2>

              <p className="mt-6 leading-8 text-neutral-300">
                {t.plannerTexto}
              </p>

              <button
                type="button"
                onClick={abrirFormulario}
                className="mt-8 bg-yellow-500 px-7 py-4 font-semibold text-black transition hover:bg-yellow-400"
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

        {/* ARTÍCULOS AUTOMÁTICOS DE SORO - WEDDING JOURNAL */}
        {(articulosCargando || articulosBodas.length > 0) && (
          <section
            aria-label={idiomaPagina === "en" ? "Wedding journal" : "Artículos e inspiración para bodas"}
            className="bg-[#faf9f6] px-4 py-9 md:px-8 md:py-12"
          >
            <div className="mx-auto max-w-5xl">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <p className="mb-2 text-[10px] font-bold tracking-[0.28em] text-[#a77b27]">
                    TRANSPORTES MX · WEDDING JOURNAL
                  </p>
                  <h2 className="font-serif text-2xl text-neutral-900 md:text-3xl">
                    {idiomaPagina === "en" ? "Wedding inspiration" : "Inspiración para tu boda"}
                  </h2>
                  <p className="mt-1 text-xs text-neutral-500">
                    {idiomaPagina === "en"
                      ? "Ideas and recommendations for your celebration."
                      : "Ideas y recomendaciones para tu celebración."}
                  </p>
                </div>

                {articulosBodas.length > 1 && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => cambiarArticulo(-1)}
                      aria-label={idiomaPagina === "en" ? "Previous article" : "Artículo anterior"}
                      className="flex h-9 w-9 items-center justify-center border border-[#d9c9aa] text-neutral-800 transition hover:bg-[#d6ad4c]"
                    >
                      <FaChevronLeft />
                    </button>
                    <button
                      type="button"
                      onClick={() => cambiarArticulo(1)}
                      aria-label={idiomaPagina === "en" ? "Next article" : "Artículo siguiente"}
                      className="flex h-9 w-9 items-center justify-center border border-[#d9c9aa] text-neutral-800 transition hover:bg-[#d6ad4c]"
                    >
                      <FaChevronRight />
                    </button>
                  </div>
                )}
              </div>

              {articulosCargando ? (
                <div className="h-36 animate-pulse rounded-sm bg-neutral-200" aria-label={idiomaPagina === "en" ? "Loading articles" : "Cargando artículos"} />
              ) : (
                <>
                  {articulosBodas[articuloActivo] && (() => {
                    const articulo = articulosBodas[articuloActivo];
                    return (
                      <article
                        onMouseEnter={() => setArticulosPausados(true)}
                        onMouseLeave={() => setArticulosPausados(false)}
                        onFocus={() => setArticulosPausados(true)}
                        onBlur={(event) => {
                          if (!event.currentTarget.contains(event.relatedTarget)) {
                            setArticulosPausados(false);
                          }
                        }}
                        className="grid overflow-hidden border border-[#e7ddce] bg-white shadow-sm sm:grid-cols-[220px_1fr] md:grid-cols-[280px_1fr]"
                      >
                        <div className="relative aspect-[16/9] overflow-hidden bg-[#e9e3d8] sm:aspect-auto sm:min-h-[170px]">
                          {articulo.image ? (
                            <img
                              key={articulo.image}
                              src={articulo.image}
                              alt={articulo.title || "Wedding article"}
                              className="h-full w-full object-cover"
                              loading="lazy"
                              decoding="async"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full min-h-[130px] items-center justify-center bg-gradient-to-br from-[#e9dfce] to-[#c7b18c]">
                              <FaGlassCheers className="text-4xl text-white/80" />
                            </div>
                          )}
                          {articulo.imageProvider === "Unsplash" && articulo.photographerName && (
                            <div className="absolute inset-x-0 bottom-0 bg-black/65 px-2 py-1.5 text-[10px] leading-4 text-white">
                              {idiomaPagina === "en" ? "Photo by " : "Fotografía de "}
                              {articulo.photographerUrl ? (
                                <a
                                  href={articulo.photographerUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="underline underline-offset-2 hover:text-[#f3d58a]"
                                >
                                  {articulo.photographerName}
                                </a>
                              ) : (
                                <span>{articulo.photographerName}</span>
                              )}
                              {" · "}
                              <a
                                href={articulo.unsplashUrl || "https://unsplash.com"}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="underline underline-offset-2 hover:text-[#f3d58a]"
                              >
                                Unsplash
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-col justify-center p-4 md:p-6">
                          <p className="text-[10px] font-bold tracking-[0.2em] text-[#a77b27]">
                            {idiomaPagina === "en" ? "WEDDING IDEAS & ADVICE" : "IDEAS Y CONSEJOS PARA BODAS"}
                          </p>
                          <h3 className="mt-2 font-serif text-lg leading-snug text-neutral-900 md:text-xl">
                            {articulo.title}
                          </h3>
                          <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-600 md:text-sm">
                            {articulo.excerpt || (idiomaPagina === "en"
                              ? "Discover ideas and recommendations for your celebration."
                              : "Descubre ideas y recomendaciones para tu celebración.")}
                          </p>
                          <a
                            href={articulo.url || `/blog?post=${encodeURIComponent(articulo.slug || "")}`}
                            className="mt-4 inline-flex w-fit items-center gap-2 border-b border-[#b58a35] pb-1 text-xs font-semibold text-neutral-900 hover:text-[#a77b27]"
                          >
                            {idiomaPagina === "en" ? "Read article" : "Leer artículo"}
                            <FaChevronRight />
                          </a>
                        </div>
                      </article>
                    );
                  })()}

                  {articulosBodas.length > 1 && (
                    <div className="mt-4 flex justify-center gap-2" aria-label={idiomaPagina === "en" ? "Choose article" : "Elegir artículo"}>
                      {articulosBodas.map((articulo, index) => (
                        <button
                          key={articulo.id || articulo.slug || index}
                          type="button"
                          onClick={() => setArticuloActivo(index)}
                          aria-label={idiomaPagina === "en" ? `Show article ${index + 1}` : `Ver artículo ${index + 1}`}
                          aria-current={index === articuloActivo ? "true" : undefined}
                          className={`h-1.5 rounded-full transition-all ${
                            index === articuloActivo ? "w-7 bg-[#b58a35]" : "w-2 bg-neutral-300"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        )}

        {/* FORMULARIO LATERAL */}
        {mostrarFormulario && (
          <>
            {/* Fondo oscuro clicable; el panel detiene el clic para no cerrarse */}
            <aside
              id="formulario-cotizacion"
              role="dialog"
              aria-modal="true"
              aria-labelledby="titulo-formulario-cotizacion"
              onClick={cerrarFormulario}
              className="fixed inset-0 z-[101] flex items-center justify-center bg-black/60 p-3 sm:p-5"
            >
              <div
                className="relative mx-auto max-h-[calc(100dvh-1.5rem)] w-[min(96vw,980px)] overflow-y-auto bg-white shadow-2xl sm:max-h-[calc(100dvh-2.5rem)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="w-full bg-white p-4 sm:p-5">
                <div className="mb-3 flex items-start justify-between gap-3">
                  <div>
                    <h2 id="titulo-formulario-cotizacion" className="text-xl font-semibold sm:text-2xl">
                      {t.formularioTitulo}
                    </h2>

                    <p className="mt-1.5 text-sm text-neutral-600">
                      {t.formularioSub}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={cerrarFormulario}
                    className="rounded-full p-2 text-2xl text-neutral-500 transition hover:bg-neutral-100 hover:text-black"
                    aria-label={t.cerrar}
                  >
                    <FaTimes />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();

                    void enviarSolicitud();
                  }}
                  className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-12"
                >
                  {/* Nombre */}
                  <label className="block min-w-0 sm:col-span-4">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.nombre} *
                    </span>

                    <input
                      name="nombre"
                      value={formulario.nombre}
                      onChange={cambiarCampo}
                      required
                      className="bodas-form-field w-full rounded-sm border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                    />
                  </label>

                  {/* Wedding planner */}
                  <label className="block min-w-0 sm:col-span-4">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.planner}
                    </span>

                    <input
                      name="planner"
                      value={formulario.planner}
                      onChange={cambiarCampo}
                      className="bodas-form-field w-full rounded-sm border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                    />
                  </label>

                  {/* Teléfono */}
                  <div className="min-w-0 sm:col-span-4">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.telefono}
                    </span>

                    <div className="relative flex">
                      <button
                        type="button"
                        aria-label={idiomaPagina === "en" ? "Choose country calling code" : "Elegir país y lada"}
                        aria-expanded={mostrarSelectorPais}
                        onClick={() => { setMostrarSelectorPais((visible) => !visible); setBusquedaPais(""); }}
                        className="flex h-[42px] w-[118px] shrink-0 items-center justify-center gap-1.5 rounded-l-sm border border-neutral-300 bg-white px-2 text-xs text-neutral-800 transition hover:border-blue-500 hover:bg-blue-50"
                      >
                        <BanderaLada iso={(formulario.codigoPais.split("|")[0] || "MX")} />
                        <span>{formulario.codigoPais.split("|")[0] || "MX"}</span>
                        <span>{formulario.codigoPais.split("|")[1] || "+52"}</span>
                      </button>

                      {mostrarSelectorPais && (
                        <div className="absolute left-0 top-full z-50 mt-1 w-[min(340px,calc(100vw-2rem))] overflow-hidden rounded-sm border border-neutral-200 bg-white shadow-xl">
                          <input
                            type="search"
                            value={busquedaPais}
                            onChange={(e) => setBusquedaPais(e.target.value)}
                            placeholder={idiomaPagina === "en" ? "Search country or calling code..." : "Buscar país o lada..."}
                            aria-label={idiomaPagina === "en" ? "Search countries" : "Buscar países"}
                            className="w-full border-b border-neutral-200 px-3 py-3 text-base text-neutral-900 outline-none focus:border-blue-500"
                          />
                          <div className="max-h-[min(55vh,420px)] overflow-y-auto overscroll-contain">
                            {PAISES_LADA.filter((pais) => {
                              const query = busquedaPais.trim().toLocaleLowerCase();
                              return !query ||
                                pais.nombre.toLocaleLowerCase().includes(query) ||
                                nombrePais(pais.iso, idiomaPagina).toLocaleLowerCase().includes(query) ||
                                pais.iso.toLowerCase().includes(query) ||
                                pais.lada.includes(query);
                            }).map((pais) => (
                              <button
                                key={pais.iso}
                                type="button"
                                onClick={() => {
                                  setFormulario((actual) => ({ ...actual, codigoPais: `${pais.iso}|${pais.lada}` }));
                                  setMostrarSelectorPais(false);
                                  setBusquedaPais("");
                                }}
                                className={`flex min-h-[48px] w-full items-center gap-2 px-3 py-2 text-left text-sm transition hover:bg-blue-50 ${
                                  formulario.codigoPais.startsWith(`${pais.iso}|`)
                                    ? "bg-blue-100 text-blue-800"
                                    : "text-neutral-800"
                                }`}
                              >
                                <BanderaLada iso={pais.iso} />
                                <span className="w-8 shrink-0 font-semibold">{pais.iso}</span>
                                <span className="shrink-0">{pais.lada}</span>
                                <span className="ml-auto truncate text-xs text-neutral-500">{nombrePais(pais.iso, idiomaPagina)}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <input
                        name="telefono"
                        type="tel"
                        value={formulario.telefono}
                        onChange={cambiarCampo}
                        placeholder={t.telefonoPlaceholder}
                        className="bodas-form-field h-[42px] min-w-0 flex-1 rounded-r-sm border border-l-0 border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                      />
                    </div>
                  </div>

                  {/* Correo */}
                  <label className="block min-w-0 max-w-[360px] sm:col-span-6 md:col-span-4">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.email} *
                    </span>

                    <input
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={formulario.email}
                      onChange={cambiarCampo}
                      className="bodas-form-field w-full rounded-sm border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                    />
                  </label>

                  {/* Fecha */}
                  <label className="block min-w-0 sm:col-span-4">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.fecha}
                    </span>

                    <div className="relative flex items-center">
                      <input
                        ref={fechaBodaRef}
                        id="fecha-boda-destino"
                        name="fecha"
                        type="date"
                        value={formulario.fecha}
                        onChange={cambiarCampo}
                        className="bodas-form-field bodas-date-field block h-[46px] min-h-[46px] w-full min-w-0 box-border appearance-none rounded-sm border border-neutral-300 bg-white py-0 pl-3 pr-11 text-base text-neutral-800 [color-scheme:light] outline-none"
                      />
                      <button
                        type="button"
                        aria-label={idiomaPagina === "en" ? "Open wedding date calendar" : "Abrir calendario de fecha de boda"}
                        title={idiomaPagina === "en" ? "Choose date" : "Elegir fecha"}
                        onClick={() => {
                          const campoFecha = fechaBodaRef.current;
                          if (!campoFecha) return;
                          try {
                            if (typeof campoFecha.showPicker === "function") {
                              campoFecha.showPicker();
                            } else {
                              campoFecha.focus();
                              campoFecha.click();
                            }
                          } catch {
                            campoFecha.focus();
                            campoFecha.click();
                          }
                        }}
                        className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded text-blue-600 transition hover:bg-blue-50 hover:text-blue-800"
                      >
                        <FaCalendarAlt className="text-base" />
                      </button>
                    </div>
                  </label>

                  {/* Invitados */}
                  <label className="block min-w-0 sm:col-span-4">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.invitados}
                    </span>

                    <input
                      name="invitados"
                      type="number"
                      min="1"
                      value={formulario.invitados}
                      onChange={cambiarCampo}
                      className="bodas-form-field w-full rounded-sm border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                    />
                  </label>

                  {/* Lugar */}
                  <label className="block min-w-0 sm:col-span-8">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.lugar}
                    </span>

                    <input
                      name="lugar"
                      value={formulario.lugar}
                      onChange={cambiarCampo}
                      className="bodas-form-field w-full rounded-sm border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                    />
                  </label>

                  {/* Servicios */}
                  <div className="min-w-0 sm:col-span-12">
                    <p className="mb-2 text-sm font-medium">
                      {t.serviciosLabel}
                    </p>

                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {t.opciones.map((opcion) => (
                        <label
                          key={opcion}
                          className={`bodas-service-option flex cursor-pointer items-center gap-3 rounded-sm border px-3 py-2.5 text-sm transition-all duration-200 ${
                            formulario.servicios.includes(opcion)
                              ? "is-selected border-blue-600 bg-blue-600 text-white shadow-[0_0_12px_rgba(37,99,235,0.32)]"
                              : "border-neutral-200 bg-white text-neutral-800 hover:border-blue-400 hover:shadow-[0_0_8px_rgba(37,99,235,0.16)]"
                          }}`}
                        >
                          <input
                            type="checkbox"
                            checked={formulario.servicios.includes(opcion)}
                            onChange={() => cambiarServicio(opcion)}
                            className="sr-only"
                          />
                          <span>{opcion}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Detalles */}
                  <label className="block min-w-0 sm:col-span-12">
                    <span className="mb-1.5 block text-sm font-medium">
                      {t.detalles}
                    </span>

                    <textarea
                      name="detalles"
                      value={formulario.detalles}
                      onChange={cambiarCampo}
                      rows={4}
                      placeholder={t.detallesPlaceholder}
                      className="bodas-form-field min-h-[112px] w-full resize-y rounded-sm border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none"
                    />
                  </label>

                  {/* Enviar */}
                  <button
                    type="submit"
                    disabled={enviandoSolicitud}
                    className="mt-1 flex items-center justify-center gap-3 rounded-sm bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-wait disabled:opacity-60 sm:col-span-12"
                  >
                    {enviandoSolicitud
                      ? (idiomaPagina === "en" ? "Sending..." : "Enviando...")
                      : (idiomaPagina === "en" ? "Send inquiry" : "Enviar solicitud")}
                  </button>
                </form>
                </div>
              </div>
            </aside>
          </>
        )}

        <style jsx global>{`
          @keyframes bodasSprinterTravel {
            from { transform: translate3d(0, 0, 0); }
            to { transform: translate3d(-50%, 0, 0); }
          }
          @keyframes bodasFormBlueGlow {
            0%, 100% { box-shadow: 0 0 0 rgba(37, 99, 235, 0); }
            50% { box-shadow: 0 0 13px rgba(37, 99, 235, 0.28); }
          }
          .bodas-form-field {
            transition: border-color 180ms ease, box-shadow 220ms ease, background-color 180ms ease;
          }
          .bodas-date-field {
            display: block;
            width: 100%;
            min-width: 0;
            height: 46px;
            min-height: 46px;
            box-sizing: border-box;
            font-size: 16px;
            -webkit-appearance: none;
            appearance: none;
          }
          .bodas-date-field::-webkit-date-and-time-value {
            text-align: left;
            min-height: 1.4em;
          }
          @media (max-width: 640px) {
            .bodas-date-field { width: 100%; height: 46px; min-height: 46px; font-size: 16px; }
          }
          .bodas-form-field:hover {
            border-color: rgba(37, 99, 235, 0.72);
            box-shadow: 0 0 8px rgba(37, 99, 235, 0.15);
          }
          .bodas-form-field:focus,
          .bodas-form-field:focus-visible {
            border-color: #2563eb;
            outline: 2px solid rgba(37, 99, 235, 0.2);
            outline-offset: 1px;
            box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.08), 0 0 14px rgba(37, 99, 235, 0.28);
            animation: bodasFormBlueGlow 900ms ease-in-out 1;
          }
          .bodas-service-option:hover {
            border-color: #3b82f6;
            box-shadow: 0 0 10px rgba(37, 99, 235, 0.2);
          }
          .bodas-service-option.is-selected {
            border-color: #2563eb;
            background: #2563eb;
            color: #fff;
            box-shadow: 0 0 13px rgba(37, 99, 235, 0.3);
          }
          @media (prefers-reduced-motion: reduce) {
            .bodas-form-field:focus { animation: none; }
            .bodas-service-option { transition: none; }
          }

          /* Banda a todo lo ancho de la ventana, aunque el contenido padre tenga max-width. */
          .bodas-sprinter-band {
            position: relative;
            left: auto;
            width: 100%;
            max-width: 100%;
            margin-left: 0;
            height: 145px;
            padding: 0;
            background: transparent;
            display: flex;
            align-items: center;
            isolation: isolate;
          }
          .bodas-sprinter-track {
            display: flex;
            align-items: center;
            width: max-content;
            flex: 0 0 auto;
            animation: bodasSprinterTravel 42s linear infinite;
            will-change: transform;
          }
          .bodas-sprinter-group {
            display: flex;
            flex: 0 0 auto;
            align-items: center;
            gap: 0;
            padding-right: 0;
          }
          .bodas-sprinter-vehicle {
            display: block;
            width: clamp(225px, 18vw, 250px);
            height: 150px;
            flex: 0 0 auto;
            margin-right: -48px;
            object-fit: contain;
            object-position: center;
            filter: none;
            background: transparent;
          }
          @media (max-width: 640px) {
            .bodas-sprinter-band {
              height: 125px;
              margin-top: 8px;
              margin-bottom: 12px;
            }
            .bodas-sprinter-track { animation-duration: 30s; }
            .bodas-sprinter-group {
              gap: 1px;
              padding-right: 1px;
            }
            .bodas-sprinter-vehicle {
              width: 205px;
              height: 120px;
              margin-right: -42px;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .bodas-sprinter-track {
              animation: none;
              transform: none;
            }
          }
        `}</style>

        {/* FOOTER DE LA PÁGINA */}
        <footer className="bg-black px-6 py-8 text-center text-sm text-neutral-400">
          {t.pie}

          <p className="mt-2 text-yellow-500">
            transportesmx.org
          </p>
        </footer>
      </main>
    </>
  );
}
