import { access, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataPath = path.join(projectRoot, "src", "data", "riceVarieties.ts");
const imageDirectories = {
  RICE_DIR: path.join(projectRoot, "public", "images", "products", "rice-millets"),
  AVAL_DIR: path.join(projectRoot, "public", "images", "products", "aval-flakes"),
};
const expectedCounts = { RICE_DIR: 22, AVAL_DIR: 8 };
const dataSource = await readFile(dataPath, "utf8");
const imageRecords = [];
const jpegPattern = /\bjpeg:\s*`\$\{(RICE_DIR|AVAL_DIR)\}([^`]+)`/g;

for (const match of dataSource.matchAll(jpegPattern)) {
  const recordEnd = dataSource.indexOf("\n  },", match.index);
  if (recordEnd === -1) throw new Error(`Could not find the end of the image record for ${match[2]}`);
  const record = dataSource.slice(match.index, recordEnd);
  const smallMatch = record.match(/\bwebpSmall:\s*`\$\{(RICE_DIR|AVAL_DIR)\}([^`]+)`/);
  const largeMatch = record.match(/\bwebpLarge:\s*`\$\{(RICE_DIR|AVAL_DIR)\}([^`]+)`/);
  const smallWidthMatch = record.match(/\bwebpSmallWidth:\s*(\d+)/);
  const largeWidthMatch = record.match(/\bwebpLargeWidth:\s*(\d+)/);
  if (!smallMatch || !largeMatch || !smallWidthMatch || !largeWidthMatch) {
    throw new Error(`Incomplete WebP mapping for ${match[2]} in ${dataPath}`);
  }
  if (smallMatch[1] !== match[1] || largeMatch[1] !== match[1]) {
    throw new Error(`Image directories do not match for ${match[2]}`);
  }
  imageRecords.push({
    directory: match[1], jpeg: match[2], small: smallMatch[2],
    smallWidth: Number(smallWidthMatch[1]), large: largeMatch[2],
    largeWidth: Number(largeWidthMatch[1]),
  });
}

for (const [directory, expected] of Object.entries(expectedCounts)) {
  const actual = imageRecords.filter((record) => record.directory === directory).length;
  if (actual !== expected) throw new Error(`Expected ${expected} ${directory} image records, found ${actual}`);
}
if (imageRecords.length !== 30) throw new Error(`Expected 30 mapped product photographs, found ${imageRecords.length}`);

let created = 0;
let reused = 0;
for (const record of imageRecords) {
  const imageDirectory = imageDirectories[record.directory];
  const input = path.join(imageDirectory, record.jpeg);
  await access(input);
  await mkdir(imageDirectory, { recursive: true });
  for (const variant of [
    { filename: record.small, width: record.smallWidth },
    { filename: record.large, width: record.largeWidth },
  ]) {
    if (!variant.filename.endsWith(`-${variant.width}.webp`)) {
      throw new Error(`Filename/width mismatch: ${variant.filename} expects ${variant.width}px`);
    }
    const output = path.join(imageDirectory, variant.filename);
    let isCurrent = false;
    try {
      const metadata = await sharp(output).metadata();
      isCurrent = metadata.format === "webp" && metadata.width === variant.width;
    } catch {
      // Missing, invalid, or unreadable derivatives are regenerated from the original.
    }
    if (isCurrent) { reused += 1; continue; }
    const result = await sharp(input)
      .rotate()
      .resize({ width: variant.width, withoutEnlargement: true })
      .webp({ quality: 75, effort: 5 })
      .toFile(output);
    if (result.format !== "webp" || result.width !== variant.width) {
      throw new Error(`${record.jpeg} produced ${result.width}px instead of ${variant.width}px for ${variant.filename}`);
    }
    created += 1;
    console.log(`Created ${record.directory}/${variant.filename} (${result.width}×${result.height})`);
  }
}
console.log(`Image optimization complete: ${imageRecords.length} originals, ${created} WebP variants created, ${reused} verified existing variants reused. Original JPEGs were not modified.`);
