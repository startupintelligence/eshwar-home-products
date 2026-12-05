import { access, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imageDir = path.join(projectRoot, "public", "images", "products", "rice-millets");
const maxWidth = 640;
const sources = [
  "Black_Kavuni_Rice.jpeg",
  "Poongar_Rice.jpeg",
  "seeraga_samba_rice.jpeg",
  "garudan_samba_rice.jpeg",
  "thooyamalli_rice.jpeg",
  "thanga_samba_rice.jpeg",
  "Iluppai_Poo_Samba.jpeg",
  "kerala_matta_rice.jpeg",
  "kodo_Millet_rice.jpeg",
  "salem_sanna_rice.jpeg",
  "Finger_millet.jpeg",
];

await mkdir(imageDir, { recursive: true });
for (const filename of sources) {
  const input = path.join(imageDir, filename);
  const output = path.join(imageDir, filename.replace(/\.jpeg$/i, "-640.webp"));
  await access(input);

  let alreadyOptimized = false;
  try {
    const existing = await sharp(output).metadata();
    alreadyOptimized = Boolean(existing.width && existing.width <= maxWidth);
  } catch {
    // Missing or unreadable output is regenerated from the untouched JPEG.
  }
  if (alreadyOptimized) {
    console.log(`Using existing ${path.basename(output)}`);
    continue;
  }

  const result = await sharp(input)
    .rotate()
    .resize({ width: maxWidth, withoutEnlargement: true })
    .webp({ quality: 75, effort: 5 })
    .toFile(output);

  if (result.width > maxWidth) {
    throw new Error(`${filename} produced an image wider than ${maxWidth}px`);
  }
  console.log(`Created ${path.basename(output)} (${result.width}×${result.height})`);
}
