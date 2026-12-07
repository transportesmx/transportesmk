import fs from "fs";
import path from "path";

const EXTENSIONES_ADMITIDAS = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif",
]);

export default function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", ["GET"]);
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const carpeta = path.join(process.cwd(), "public", "galeria-bodas");
    const nombres = fs.readdirSync(carpeta, { withFileTypes: true })
      .filter((entrada) => entrada.isFile())
      .map((entrada) => entrada.name)
      .filter((nombre) => EXTENSIONES_ADMITIDAS.has(path.extname(nombre).toLowerCase()))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

    const images = nombres.map((name) => ({
      name,
      alt: name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
      src: `/galeria-bodas/${encodeURIComponent(name)}`,
    }));

    res.setHeader("Cache-Control", "no-store, max-age=0");
    return res.status(200).json({ images });
  } catch (error) {
    console.error("API galeria-bodas:", error);
    return res.status(200).json({ images: [] });
  }
}
