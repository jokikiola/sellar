"use client";

import { useEffect, useState } from "react";

type ExtractedPalette = {
  accent: string;
  accentStrong: string;
  accentSoft: string;
  accentContrast: string;
  brass: string;
  darkAccent: string;
  darkAccentStrong: string;
  darkAccentSoft: string;
};

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return [Math.round(h * 360), Math.round(s * 100), Math.round(l * 100)];
}

function derivePaletteFromImage(img: HTMLImageElement): ExtractedPalette | null {
  try {
    const canvas = document.createElement("canvas");
    const size = 48;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(img, 0, 0, size, size);
    const data = ctx.getImageData(0, 0, size, size).data;

    // Bucket hues into 12 bins (30 deg each) weighted by saturation & mid-tone luminance
    const bins = Array.from({ length: 12 }, () => ({
      weight: 0,
      r: 0,
      g: 0,
      b: 0,
      count: 0,
    }));

    for (let i = 0; i < data.length; i += 4) {
      const a = data[i + 3];
      if (a < 180) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const [h, s, l] = rgbToHsl(r, g, b);

      // Ignore near-white, near-black, or completely grey pixels
      if (l < 12 || l > 88 || s < 18) continue;

      const binIndex = Math.floor(h / 30) % 12;
      const weight = (s / 100) * (1 - Math.abs(l - 45) / 55);
      bins[binIndex].weight += Math.max(0.1, weight);
      bins[binIndex].r += r;
      bins[binIndex].g += g;
      bins[binIndex].b += b;
      bins[binIndex].count += 1;
    }

    const sortedBins = [...bins].sort((a, b) => b.weight - a.weight);
    const primary = sortedBins[0];
    if (!primary || primary.count === 0) return null;

    const avgR = Math.round(primary.r / primary.count);
    const avgG = Math.round(primary.g / primary.count);
    const avgB = Math.round(primary.b / primary.count);
    const [h, s] = rgbToHsl(avgR, avgG, avgB);

    const sat = Math.min(82, Math.max(48, s));
    const secondary = sortedBins.find(
      (bin) => bin.count > 0 && Math.abs(rgbToHsl(bin.r / bin.count, bin.g / bin.count, bin.b / bin.count)[0] - h) > 35,
    );
    const secH = secondary && secondary.count > 0
      ? rgbToHsl(secondary.r / secondary.count, secondary.g / secondary.count, secondary.b / secondary.count)[0]
      : (h + 38) % 360;

    return {
      accent: `hsl(${h} ${sat}% 34%)`,
      accentStrong: `hsl(${h} ${sat}% 26%)`,
      accentSoft: `hsl(${h} ${Math.min(70, sat)}% 93%)`,
      accentContrast: "#ffffff",
      brass: `hsl(${secH} 68% 48%)`,
      darkAccent: `hsl(${h} ${Math.min(88, sat + 12)}% 64%)`,
      darkAccentStrong: `hsl(${h} ${Math.min(92, sat + 15)}% 72%)`,
      darkAccentSoft: `hsl(${h} 45% 18%)`,
    };
  } catch {
    return null;
  }
}

export function BookColorSync({ coverUrl }: { coverUrl?: string | null }) {
  const [palette, setPalette] = useState<ExtractedPalette | null>(null);

  useEffect(() => {
    const src = coverUrl || "/images/book-cover.png";
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = () => {
      if (cancelled) return;
      const next = derivePaletteFromImage(img);
      if (next) setPalette(next);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [coverUrl]);

  if (!palette) return null;

  const css = `
    :root {
      --shop-accent: ${palette.accent};
      --shop-accent-strong: ${palette.accentStrong};
      --shop-accent-soft: ${palette.accentSoft};
      --shop-accent-contrast: ${palette.accentContrast};
      --shop-brass: ${palette.brass};
      --shop-glow:
        radial-gradient(ellipse 65% 50% at 82% 12%, color-mix(in srgb, ${palette.accent} 16%, transparent), transparent 62%),
        radial-gradient(ellipse 55% 45% at 12% 35%, color-mix(in srgb, ${palette.brass} 12%, transparent), transparent 60%);
    }
    .dark {
      --shop-accent: ${palette.darkAccent};
      --shop-accent-strong: ${palette.darkAccentStrong};
      --shop-accent-soft: ${palette.darkAccentSoft};
      --shop-accent-contrast: #081220;
      --shop-brass: ${palette.brass};
      --shop-glow:
        radial-gradient(ellipse 65% 50% at 82% 12%, color-mix(in srgb, ${palette.darkAccent} 18%, transparent), transparent 62%),
        radial-gradient(ellipse 55% 45% at 12% 35%, color-mix(in srgb, ${palette.brass} 12%, transparent), transparent 60%);
    }
  `;

  return <style dangerouslySetInnerHTML={{ __html: css }} />;
}
