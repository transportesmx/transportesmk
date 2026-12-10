
const SORO_TOKEN =
  process.env.SORO_TOKEN ||
  '07d3aead-54ab-43cd-b99d-6791c24828a9';

const SORO_API =
  `https://app.trysoro.com/api/embed/${SORO_TOKEN}/articles`;

const KEYWORDS_BODAS = [
  'boda',
  'bodas',
  'wedding',
  'weddings',
  'novia',
  'novios',
  'invitados',
  'wedding planner',
  'planner',
  'hacienda',
  'salon de eventos',
  'salón de eventos',
  'ceremonia',
  'recepcion',
  'recepción',
  'banquete',
  'traslado de invitados',
  'transporte para bodas',
];

function normalizeArticle(article) {
  const slug = article.slug || '';

  return {
    id: article.id || slug,
    slug,
    title: article.title || '',
    excerpt: article.excerpt || '',
    date: article.date || '',
    isoDate: article.isoDate || '',
    image: article.image || '',
    url: `/blog?post=${encodeURIComponent(slug)}`,
  };
}

export async function getSoroArticles() {
  const firstResponse = await fetch(`${SORO_API}?page=1`, {
    cache: 'no-store',
  });

  if (!firstResponse.ok) {
    throw new Error(
      `Error al consultar Soro: ${firstResponse.status}`
    );
  }

  const firstData = await firstResponse.json();

  const totalPages = Math.max(
    1,
    Number(firstData.totalPages) || 1
  );

  const articles = [...(firstData.articles || [])];

  for (let page = 2; page <= totalPages; page++) {
    const response = await fetch(
      `${SORO_API}?page=${page}`,
      { cache: 'no-store' }
    );

    if (!response.ok) {
      throw new Error(
        `Error al consultar página ${page} de Soro`
      );
    }

    const data = await response.json();

    articles.push(...(data.articles || []));
  }

  const uniqueArticles = new Map();

  for (const article of articles) {
    if (!article.slug || !article.title) continue;

    const normalized = normalizeArticle(article);

    uniqueArticles.set(normalized.slug, normalized);
  }

  return Array.from(uniqueArticles.values());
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
      content.includes(keyword)
    );
  });
}
