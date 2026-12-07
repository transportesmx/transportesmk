
const fs = require("fs");
const path = require("path");

const carpeta = path.join(
  process.cwd(),
  "public",
  "galeria-bodas"
);

const archivoManifest = path.join(
  carpeta,
  "manifest.json"
);

const extensiones = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".heic",
  ".heif",
]);

try {
  if (!fs.existsSync(carpeta)) {
    fs.mkdirSync(carpeta, { recursive: true });
  }

  const imagenes = fs
    .readdirSync(carpeta, { withFileTypes: true })
    .filter((entrada) => entrada.isFile())
    .map((entrada) => entrada.name)
    .filter((nombre) =>
      extensiones.has(
        path.extname(nombre).toLowerCase()
      )
    )
    .sort((a, b) =>
      a.localeCompare(b, undefined, {
        numeric: true,
        sensitivity: "base",
      })
    )
    .map((nombre) => ({
      name: nombre,
      alt: path
        .parse(nombre)
        .name
        .replace(/[-_]+/g, " "),
      src: `/galeria-bodas/${encodeURIComponent(nombre)}`,
    }));

  fs.writeFileSync(
    archivoManifest,
    JSON.stringify({ images: imagenes }, null, 2),
    "utf8"
  );

  console.log(
    `Galería generada: ${imagenes.length} fotografías`
  );
} catch (error) {
  console.error("Error al generar la galería:", error);
  process.exit(1);
}
