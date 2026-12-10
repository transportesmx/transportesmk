
const SORO_TOKEN = process.env.SORO_TOKEN;

const SORO_API = SORO_TOKEN
  ? `https://app.trysoro.com/api/embed/${SORO_TOKEN}/articles`
  : null;

const KEYWORDS_BODAS = [
  "boda",
  "bodas",
  "wedding",
  "weddings",
  "novia",
  "novios",
  "invitados",
  "wedding planner",
  "planner",
  "hacienda",
  "salon de eventos",
  "salón de eventos",
  "ceremonia",
  "recepcion",
  "recepción",
  "banquete",
  "traslado de invitados",
  "transporte para bodas",
  "San Miguel de Allende",
  "destination wedding",
  "venue",
];

function normalizeArticle(article) {
  const slug = article.slug || "";

  return {
    id: article.id || slug,
    slug,
    title: article.title || "",
    excerpt: article.excerpt || "",
    date: article.date || "",
    isoDate: article.isoDate || "",
    image: article.image || "",
    url: `/blog?post=${encodeURIComponent(slug)}`,
  };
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

    if (!result.ok) continue;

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

  return articles.filter((article) => {
    const content = `
      ${article.title}
      ${article.excerpt}
      ${article.slug}
    `.toLowerCase();

    return KEYWORDS_BODAS.some((keyword) =>
      content.includes(keyword.toLowerCase())
    );
  });
}
