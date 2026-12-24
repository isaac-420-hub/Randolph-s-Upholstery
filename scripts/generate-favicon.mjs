import sharp from "sharp";
import { readFileSync, writeFileSync } from "node:fs";

const svg = readFileSync("public/favicon.svg");

const sizes = [16, 32, 192, 512];
for (const size of sizes) {
  await sharp(svg)
    .resize(size, size)
    .png()
    .toFile(`public/favicon-${size}x${size}.png`);
  console.log(`✓ favicon-${size}x${size}.png`);
}

// Apple touch icon
await sharp(svg).resize(180, 180).png().toFile("public/apple-touch-icon.png");
console.log("✓ apple-touch-icon.png");

// ICO file (contains 16, 32, 48)
const ico = await sharp(svg).resize(256, 256).png().toBuffer();
writeFileSync("public/favicon.ico", ico);
console.log("✓ favicon.ico");