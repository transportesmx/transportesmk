
const [articulosBodas, setArticulosBodas] = useState([]);
const [articuloActivo, setArticuloActivo] = useState(0);
const [articulosCargando, setArticulosCargando] = useState(true);
const [articulosPausados, setArticulosPausados] = useState(false);

useEffect(() => {
  let cancelado = false;

  fetch("/api/bodas-articulos")
    .then((response) => {
      if (!response.ok) throw new Error("Error al cargar artículos");
      return response.json();
    })
    .then((data) => {
      if (!cancelado) {
        setArticulosBodas(
          Array.isArray(data.articles) ? data.articles : []
        );
        setArticulosCargando(false);
      }
    })
    .catch((error) => {
      console.error("Artículos de bodas:", error);
      if (!cancelado) setArticulosCargando(false);
    });

  return () => {
    cancelado = true;
  };
}, []);

useEffect(() => {
  if (
    articulosPausados ||
    articulosBodas.length < 2
  ) return;

  const intervalo = window.setInterval(() => {
    setArticuloActivo((actual) =>
      (actual + 1) % articulosBodas.length
    );
  }, 7000);

  return () => window.clearInterval(intervalo);
}, [articulosBodas.length, articulosPausados]);

const cambiarArticulo = (direccion) => {
  setArticuloActivo((actual) =>
    (actual + direccion + articulosBodas.length) %
    articulosBodas.length
  );
};
