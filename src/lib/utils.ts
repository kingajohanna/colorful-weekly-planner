import { clsx, type ClassValue } from "clsx";
import { Area } from "react-easy-crop";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export async function getCroppedImg(
  imageSrc: string,
  crop: Area
): Promise<string> {
  const image = new Image();
  image.src = imageSrc;
  await new Promise((resolve) => (image.onload = resolve));

  const canvas = document.createElement("canvas");
  canvas.width = crop.width;
  canvas.height = crop.height;
  const ctx = canvas.getContext("2d");

  if (!ctx) throw new Error("No 2d context");

  ctx.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    crop.width,
    crop.height
  );

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) return reject(new Error("Canvas is empty"));
      const fileUrl = URL.createObjectURL(blob);
      resolve(fileUrl); // or return the blob/file directly
    }, "image/jpeg");
  });
}

/**
 * Checks if a color is black, grey, or white (neutral colors)
 */
function isNeutralColor(r: number, g: number, b: number): boolean {
  // Calculate saturation (how colorful vs grey)
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const saturation = max === 0 ? 0 : (max - min) / max;

  // Exclude colors that are too dark (black), too light (white), or have low saturation (grey)
  const brightness = (r + g + b) / 3;
  const isTooDark = brightness < 30; // Very dark/black
  const isTooLight = brightness > 230; // Very light/white
  const isGrey = saturation < 0.15; // Low saturation = grey

  return isTooDark || isTooLight || isGrey;
}

/**
 * Calculates color vibrancy score (higher = more vibrant)
 */
function getVibrancyScore(r: number, g: number, b: number): number {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const saturation = max === 0 ? 0 : (max - min) / max;
  const brightness = (r + g + b) / 3;

  // Prefer colors that are moderately bright and saturated
  const brightnessScore = 1 - Math.abs(brightness - 128) / 128; // Prefer mid-range brightness
  return saturation * brightnessScore;
}

/**
 * Extracts the dominant color from an image, excluding black, grey, and white
 * @param imageSrc - The image source (URL or data URL)
 * @returns A hex color string (e.g., "#RRGGBB")
 */
export async function extractDominantColor(imageSrc: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.src = imageSrc;

    image.onload = () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");

      if (!ctx) {
        reject(new Error("Could not get 2d context"));
        return;
      }

      // Sample a larger area for better color detection
      const sampleSize = 200;
      canvas.width = sampleSize;
      canvas.height = sampleSize;

      ctx.drawImage(image, 0, 0, sampleSize, sampleSize);

      const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const data = imageData.data;

      // Group colors by quantized RGB values, excluding neutral colors
      const colorMap = new Map<string, { count: number; vibrancy: number }>();

      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];

        // Skip transparent pixels
        if (a < 128) continue;

        // Skip neutral colors (black, grey, white)
        if (isNeutralColor(r, g, b)) continue;

        // Quantize for grouping
        const qr = Math.floor(r / 16) * 16;
        const qg = Math.floor(g / 16) * 16;
        const qb = Math.floor(b / 16) * 16;
        const colorKey = `${qr},${qg},${qb}`;

        const vibrancy = getVibrancyScore(r, g, b);
        const existing = colorMap.get(colorKey);

        if (existing) {
          colorMap.set(colorKey, {
            count: existing.count + 1,
            vibrancy: Math.max(existing.vibrancy, vibrancy),
          });
        } else {
          colorMap.set(colorKey, { count: 1, vibrancy });
        }
      }

      // Find the most common vibrant color
      // Score = count * vibrancy to balance frequency and colorfulness
      let bestScore = 0;
      let dominantColor = "#b8e3f5"; // Default fallback color (light blue)

      colorMap.forEach(({ count, vibrancy }, colorKey) => {
        const score = count * vibrancy;
        if (score > bestScore) {
          bestScore = score;
          const [r, g, b] = colorKey.split(",").map(Number);
          dominantColor = `#${r.toString(16).padStart(2, "0")}${g
            .toString(16)
            .padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
        }
      });

      resolve(dominantColor);
    };

    image.onerror = () => {
      reject(new Error("Failed to load image"));
    };
  });
}

/**
 * Converts a hex color to RGB values
 * @param hex - Hex color string (e.g., "#RRGGBB" or "RRGGBB")
 * @returns Object with r, g, b values (0-255)
 */
function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

/**
 * Calculates the relative luminance of a color (perceived brightness)
 * Uses the formula from WCAG 2.0: https://www.w3.org/TR/WCAG20/#relativeluminancedef
 * @param hex - Hex color string
 * @returns Luminance value between 0 (dark) and 1 (light)
 */
export function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  if (!rgb) return 0.5; // Default to medium if invalid

  const { r, g, b } = rgb;

  // Convert to relative luminance
  const [rs, gs, bs] = [r, g, b].map((val) => {
    val = val / 255;
    return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
  });

  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

/**
 * Determines the appropriate text color (light or dark) based on background brightness
 * @param backgroundColor - Hex color string of the background
 * @returns Hex color string for text ("#FFFFFF" for dark backgrounds, "#1E3A5F" for light backgrounds)
 */
export function getContrastingTextColor(backgroundColor: string): string {
  const luminance = getLuminance(backgroundColor);
  // Use a threshold of 0.5 - if luminance is below this, use light text, otherwise dark text
  return luminance < 0.5 ? "#FFFFFF" : "#1E3A5F";
}
