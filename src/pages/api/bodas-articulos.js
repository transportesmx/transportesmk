
import { getWeddingArticles } from "@/lib/soroArticles";

const UNSPLASH_API = "https://api.unsplash.com";

async function buscarFotoUnsplash(article) {
  const accessKey = process.env.UNSPLASH_ACCESS_KEY;

  if (!accessKey) {
    console.error("Falta configurar UNSPLASH_ACCESS_KEY en Vercel.");
    return null;
  }

  try {
    // Búsqueda de fotografía relacionada con bodas y San Miguel de Allende.
    const termino = `${article.title} wedding hacienda Mexico`;

    const url = new URL(`${UNSPLASH_API}/search/photos`);
    url.searchParams.set("query", termino);
    url.searchParams.set("per_page", "1");
    url.searchParams.set("orientation", "landscape");
    url.searchParams.set("content_filter", "high");

    const response = await fetch(url.toString(), {
      headers: {
        Authorization: `Client-ID ${accessKey}`,
        "Accept-Version": "v1",
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Error de Unsplash:", response.status, errorText);
      return null;
    }

    const data = await response.json();
    const photo = data.results?.[0];

    if (!photo) return null;

    const utm = "?utm_source=transportes_mx_weddings&utm_medium=referral";

    return {
      image: photo.urls.regular,
      imageProvider: "Unsplash",
      photographerName: photo.user?.name || "Fotógrafo de Unsplash",
      photographerUrl: photo.user?.links?.html
        ? `${photo.user.links.html}${utm}`
        : `https://unsplash.com${utm}`,
      unsplashUrl: photo.links?.html
        ? `${photo.links.html}${utm}`
        : `https://unsplash.com${utm}`,
    };
  } catch (error) {
    console.error("Error buscando fotografía en Unsplash:", error);
    return null;
  }
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  try {
    const articles = await getWeddingArticles();
    const seleccionados = articles.slice(0, 6);

    const resultados = await Promise.all(
      seleccionados.map(async (article) => {
        // Si Soro ya proporciona imagen, se conserva.
        if (article.image) {
          return {
            ...article,
            imageProvider: "Soro",
            photographerName: null,
            photographerUrl: null,
            unsplashUrl: null,
          };
        }

        // Si Soro no proporciona imagen, buscamos en Unsplash.
        const foto = await buscarFotoUnsplash(article);

        return {
          ...article,
          image: foto?.image || "",
          imageProvider: foto?.imageProvider || null,
          photographerName: foto?.photographerName || null,
          photographerUrl: foto?.photographerUrl || null,
          unsplashUrl: foto?.unsplashUrl || null,
        };
      })
    );

    res.setHeader(
      "Cache-Control",
      "s-maxage=1800, stale-while-revalidate=86400"
    );

    return res.status(200).json({
      articles: resultados,
    });
  } catch (error) {
    console.error("Error en artículos de bodas:", error);

    return res.status(500).json({
      articles: [],
      error: "No se pudieron consultar los artículos.",
    });
  }
}
