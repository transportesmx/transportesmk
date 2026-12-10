
import { getWeddingArticles } from "@/lib/soroArticles";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Método no permitido" });
  }

  try {
    const articles = await getWeddingArticles();

    const seleccionados = articles.slice(0, 6);

    const resultados = await Promise.all(
      seleccionados.map(async (article) => {
        let image = article.image || "";

        // Si Soro no proporciona imagen, buscar fotografía real en Pexels.
        if (!image && process.env.PEXELS_API_KEY) {
          try {
            const query = encodeURIComponent(
              `${article.title} wedding Mexico`
            );

            const response = await fetch(
              `https://api.pexels.com/v1/search?query=${query}&per_page=1&orientation=landscape`,
              {
                headers: {
                  Authorization: process.env.PEXELS_API_KEY,
                },
              }
            );

            if (response.ok) {
              const data = await response.json();
              image = data.photos?.[0]?.src?.large || "";
            }
          } catch (error) {
            console.error("Error consultando Pexels:", error);
          }
        }

        return {
          ...article,
          image,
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
