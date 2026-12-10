
import { getWeddingArticles } from "@/lib/soroArticles";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({
      error: "Método no permitido",
    });
  }

  try {
    // Obtener exclusivamente los artículos de bodas publicados en Soro SEO.
    const articles = await getWeddingArticles();

    // Mostrar un máximo de 6 artículos.
    const seleccionados = articles.slice(0, 6);

    // Conservar únicamente los datos proporcionados por Soro.
    const resultados = seleccionados.map((article) => ({
      id: article.id,
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      date: article.date,
      isoDate: article.isoDate,

      // No se buscan ni generan imágenes alternativas.
      image: article.image || "",

      url: article.url,
      imageProvider: article.image ? "Soro" : null,
    }));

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
