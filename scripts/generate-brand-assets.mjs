/**
 * Generates the brand icon set from a single vector source.
 *
 *   node scripts/generate-brand-assets.mjs
 *
 * Output: public/logo.png (512), src/app/icon.png (512), src/app/apple-icon.png (180),
 *         public/icons/icon-192.png and public/icons/icon-512.png (PWA manifest).
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import sharp from "sharp";

const root = process.cwd();

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <radialGradient id="bg" cx="50%" cy="38%" r="72%">
      <stop offset="0%" stop-color="#164E3D"/>
      <stop offset="62%" stop-color="#0B2B20"/>
      <stop offset="100%" stop-color="#07130F"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#E8C766"/>
      <stop offset="55%" stop-color="#C59B27"/>
      <stop offset="100%" stop-color="#9A7717"/>
    </linearGradient>
  </defs>

  <rect width="1024" height="1024" fill="url(#bg)"/>
  <circle cx="512" cy="512" r="436" fill="none" stroke="url(#gold)" stroke-width="18" opacity="0.85"/>

  <!-- temple plinth -->
  <rect x="252" y="742" width="520" height="46" rx="10" fill="url(#gold)"/>
  <rect x="286" y="694" width="452" height="48" rx="8" fill="url(#gold)" opacity="0.92"/>

  <!-- main shikhara -->
  <path d="M512 214 L664 694 L360 694 Z" fill="url(#gold)"/>
  <path d="M512 300 L606 694 L418 694 Z" fill="#0B2B20" opacity="0.28"/>

  <!-- tiers -->
  <path d="M430 560 L594 560 L608 600 L416 600 Z" fill="#0B2B20" opacity="0.22"/>
  <path d="M400 630 L624 630 L638 668 L386 668 Z" fill="#0B2B20" opacity="0.18"/>

  <!-- side spires -->
  <path d="M300 400 L372 694 L228 694 Z" fill="url(#gold)" opacity="0.9"/>
  <path d="M724 400 L796 694 L652 694 Z" fill="url(#gold)" opacity="0.9"/>

  <!-- doorway -->
  <path d="M512 742 L512 606 A 54 54 0 0 1 566 660 L566 742 Z" fill="#07130F" opacity="0.62"/>
  <path d="M512 742 L512 606 A 54 54 0 0 0 458 660 L458 742 Z" fill="#07130F" opacity="0.62"/>

  <!-- finial + sun -->
  <circle cx="512" cy="192" r="26" fill="url(#gold)"/>
  <rect x="504" y="214" width="16" height="60" rx="7" fill="url(#gold)"/>
</svg>`;

const outputs = [
  { file: "public/logo.png", size: 512 },
  { file: "public/icons/icon-192.png", size: 192 },
  { file: "public/icons/icon-512.png", size: 512 },
  { file: "src/app/icon.png", size: 512 },
  { file: "src/app/apple-icon.png", size: 180 },
];

const source = Buffer.from(svg);

for (const { file, size } of outputs) {
  const target = join(root, file);
  await mkdir(dirname(target), { recursive: true });
  await sharp(source, { density: 384 })
    .resize(size, size, { fit: "contain" })
    .png({ compressionLevel: 9 })
    .toFile(target);
  console.log(`wrote ${file} (${size}x${size})`);
}

// Keep the raw vector around for future edits.
await writeFile(join(root, "public/logo.svg"), svg, "utf8");
console.log("wrote public/logo.svg");
