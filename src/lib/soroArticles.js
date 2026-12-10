
const SORO_TOKEN = process.env.SORO_TOKEN;

const SORO_API = SORO_TOKEN
  ? `https://app.trysoro.com/api/embed/${SORO_TOKEN}/articles`
  : null;

// Palabras que identifican claramente contenido de bodas.
const KEYWORDS_BODAS = [
  "boda",
  "bodas",
  "wedding",
  "weddings",
  "novia",
  "novias",
  "novio",
  "novios",
  "wedding planner",
  "destination wedding",
  "destination weddings",
  "transporte para bodas",
  "traslado para bodas",
  "transporte de invitados para bodas",
  "traslado de invitados para bodas",
  "organizacion de bodas",
  "organización de bodas",
  "planificacion de bodas",
  "planificación de bodas",
];

// Palabras complementarias.
// Por sí solas NO hacen que un artículo sea considerado de bodas.
const KEYWORDS_COMPLEMENTARIAS = [
  "invitados",
  "planner",
  "hacienda",
  "salon de eventos",
  "salón de eventos",
  "ceremonia",
  "recepcion",
  "recepción",
  "banquete",
  "traslado de invitados",
  "transporte de invitados",
  "san miguel de allende",
  "venue",
  "celebracion",
  "celebración",
  "evento",
  "hotel",
  "aeropuerto",
];

function normalizarTexto(texto = "") {
  return String(texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function normalizeArticle(article) {
  const slug = article.slug || "";

  return {
    id: article.id || slug,
    slug,
    title: article.title || "",
    excerpt: article.excerpt || "",
    date: article.date || "",
    isoDate: article.isoDate || "",

    // Únicamente se utiliza la imagen proporcionada por Soro SEO.
    // Si Soro no entrega una imagen, el artículo queda sin imagen.
    image:
      typeof article.image === "string" && article.image.trim()
        ? article.image.trim()
        : "",

    url: `/blog?post=${encodeURIComponent(slug)}`,
  };
}

function esArticuloDeBodas(article) {
  const titulo = normalizarTexto(article.title);
  const resumen = normalizarTexto(article.excerpt);
  const slug = normalizarTexto(article.slug);

  const textoCompleto = `${titulo} ${resumen} ${slug}`;

  // Primera condición:
  // El título o slug debe identificar claramente una boda.
  const tituloEspecifico = KEYWORDS_BODAS.some((keyword) => {
    const palabra = normalizarTexto(keyword);

    return titulo.includes(palabra) || slug.includes(palabra);
  });

  if (tituloEspecifico) {
    return true;
  }

  // Segunda condición:
  // Si el título no es explícito, el contenido debe mencionar
  // bodas y también incluir contexto relacionado.
  const tieneReferenciaBoda = KEYWORDS_BODAS.some((keyword) =>
    textoCompleto.includes(normalizarTexto(keyword))
  );

  if (!tieneReferenciaBoda) {
    return false;
  }

  const tieneContexto = KEYWORDS_COMPLEMENTARIAS.some((keyword) =>
    textoCompleto.includes(normalizarTexto(keyword))
  );

  return tieneContexto;
}

export async function getSoroArticles() {
  if (!SORO_API) {
    throw new Error("Falta configurar SORO_TOKEN");
  }

  const response = await fetch(`${SORO_API}?page=1`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error(`Error de Soro: ${response.status}`);
  }

  const firstData = await response.json();

  const totalPages = Math.min(
    10,
    Math.max(1, Number(firstData.totalPages) || 1)
  );

  const articles = [...(firstData.articles || [])];

  for (let page = 2; page <= totalPages; page++) {
    const result = await fetch(`${SORO_API}?page=${page}`, {
      cache: "no-store",
    });

    if (!result.ok) {
      console.error(`No se pudo consultar la página ${page} de Soro`);
      continue;
    }

    const data = await result.json();
    articles.push(...(data.articles || []));
  }

  const unique = new Map();

  for (const article of articles) {
    if (!article.slug || !article.title) continue;

    const normalized = normalizeArticle(article);
    unique.set(normalized.slug, normalized);
  }

  return Array.from(unique.values());
}

export async function getWeddingArticles() {
  const articles = await getSoroArticles();

  const weddingArticles = articles.filter(esArticuloDeBodas);

  console.log(
    `[Soro Bodas] Artículos encontrados: ${weddingArticles.length} de ${articles.length}`
  );

  return weddingArticles;
}
