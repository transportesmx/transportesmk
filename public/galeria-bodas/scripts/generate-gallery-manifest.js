const fs = require("fs");
const path = require("path");

const folder = path.join(process.cwd(), "public", "galeria-bodas");
const output = path.join(folder, "manifest.json");
const accepted = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".heic", ".heif"]);

if (!fs.existsSync(folder)) {
  fs.mkdirSync(folder, { recursive: true });
}

const images = fs.readdirSync(folder, { withFileTypes: true })
  .filter((entry) => entry.isFile() && entry.name.toLowerCase() !== "manifest.json")
  .map((entry) => entry.name)
  .filter((name) => accepted.has(path.extname(name).toLowerCase()))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }))
  .map((name) => ({
    name,
    alt: name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
    src: `/galeria-bodas/${encodeURIComponent(name)}`,
  }));

fs.writeFileSync(output, JSON.stringify({ images }, null, 2), "utf8");
console.log(`[gallery] Manifest generated: ${images.length} image(s)`);
