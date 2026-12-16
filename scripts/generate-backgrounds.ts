import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const outputRoot = path.join(process.cwd(), "public", "backgrounds");

const themes = {
  beige: {
    start: "#f7edda",
    end: "#decaa6",
    accent: "#9b7d4c",
    glow: "#fffaf0",
  },
  green: {
    start: "#e4ecdf",
    end: "#a9bda1",
    accent: "#536b4d",
    glow: "#f7fbf3",
  },
  lavender: {
    start: "#eee9f4",
    end: "#b8aacc",
    accent: "#74638f",
    glow: "#fbf8ff",
  },
  ramadan: {
    start: "#173f39",
    end: "#0d2926",
    accent: "#d4b66b",
    glow: "#2f6860",
  },
  sand: {
    start: "#fbf3e4",
    end: "#e2cca6",
    accent: "#a9854f",
    glow: "#fffdf4",
  },
  olive: {
    start: "#eef0df",
    end: "#adb37e",
    accent: "#626340",
    glow: "#fbfcf0",
  },
  rose: {
    start: "#f8ece8",
    end: "#d1a49c",
    accent: "#95635c",
    glow: "#fff8f5",
  },
  sky: {
    start: "#e8f1f4",
    end: "#9ebfcb",
    accent: "#527080",
    glow: "#f8fcff",
  },
  mint: {
    start: "#e8f4ed",
    end: "#9fc8b4",
    accent: "#4d7563",
    glow: "#f7fffb",
  },
  amber: {
    start: "#f9e8c8",
    end: "#d09a52",
    accent: "#835c2b",
    glow: "#fff8e9",
  },
  dawn: {
    start: "#e9eaf5",
    end: "#a2a8ca",
    accent: "#626795",
    glow: "#fbfaff",
  },
  night: {
    start: "#223145",
    end: "#101c2b",
    accent: "#a9bed0",
    glow: "#35526e",
  },
} as const;

const sizes = {
  thumbnail: { width: 640, height: 640 },
  square: { width: 1080, height: 1080 },
  portrait: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
} as const;

function backgroundSvg(theme: keyof typeof themes, width: number, height: number) {
  const colors = themes[theme];
  const maxSide = Math.max(width, height);
  const minSide = Math.min(width, height);
  const crescentX = width * 0.78;
  const crescentY = height * 0.18;
  const crescentRadius = minSide * 0.085;

  return `
  <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="base" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="${colors.start}"/>
        <stop offset="1" stop-color="${colors.end}"/>
      </linearGradient>
      <radialGradient id="glow" cx="0.18" cy="0.08" r="0.9">
        <stop offset="0" stop-color="${colors.glow}" stop-opacity="0.72"/>
        <stop offset="0.55" stop-color="${colors.glow}" stop-opacity="0.12"/>
        <stop offset="1" stop-color="${colors.glow}" stop-opacity="0"/>
      </radialGradient>
      <pattern id="diamonds" width="${maxSide / 9}" height="${maxSide / 9}" patternUnits="userSpaceOnUse">
        <path d="M${maxSide / 18} 0L${maxSide / 9} ${maxSide / 18}L${maxSide / 18} ${maxSide / 9}L0 ${maxSide / 18}Z" fill="none" stroke="${colors.accent}" stroke-opacity="0.08" stroke-width="2"/>
      </pattern>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#base)"/>
    <rect width="${width}" height="${height}" fill="url(#diamonds)" opacity="0.65"/>
    <rect width="${width}" height="${height}" fill="url(#glow)"/>
    <circle cx="${width * 0.08}" cy="${height * 0.82}" r="${minSide * 0.32}" fill="${colors.accent}" opacity="0.07"/>
    <circle cx="${width * 0.9}" cy="${height * 0.88}" r="${minSide * 0.24}" fill="${colors.glow}" opacity="0.11"/>
    <path d="M${crescentX + crescentRadius * 0.32} ${crescentY - crescentRadius}A${crescentRadius} ${crescentRadius} 0 1 0 ${crescentX + crescentRadius * 0.32} ${crescentY + crescentRadius}A${crescentRadius * 0.82} ${crescentRadius * 0.82} 0 1 1 ${crescentX + crescentRadius * 0.32} ${crescentY - crescentRadius}Z" fill="${colors.accent}" opacity="0.18"/>
    <rect x="${width * 0.08}" y="${height * 0.08}" width="${width * 0.84}" height="${height * 0.84}" rx="${minSide * 0.035}" fill="none" stroke="${colors.accent}" stroke-opacity="0.16" stroke-width="2"/>
  </svg>`;
}

async function main() {
  for (const theme of Object.keys(themes) as Array<keyof typeof themes>) {
    const directory = path.join(outputRoot, theme);
    await mkdir(directory, { recursive: true });

    for (const [sizeName, dimensions] of Object.entries(sizes)) {
      const svg = backgroundSvg(theme, dimensions.width, dimensions.height);
      await sharp(Buffer.from(svg))
        .webp({ quality: sizeName === "thumbnail" ? 82 : 90 })
        .toFile(path.join(directory, `${sizeName}.webp`));
    }
  }

  console.log("Generated WebP backgrounds successfully.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
