/**
 * Utility for color extraction and palette generation from album artwork or colorHex
 */

export interface TrackColorPalette {
  primary: string;      // Main dominant color (e.g. #FF4E00)
  secondary: string;    // Complementary ambient color (e.g. #4338CA)
  accent: string;       // Vibrant highlight (e.g. #EC4899 or #38BDF8)
  darkBg: string;       // Deep background tint (e.g. #0A0A0F)
}

// Convert Hex to HSL
function hexToHSL(hex: string): { h: number; s: number; l: number } {
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  const num = parseInt(c, 16);
  if (isNaN(num)) return { h: 20, s: 100, l: 50 }; // fallback orange

  const r = ((num >> 16) & 255) / 255;
  const g = ((num >> 8) & 255) / 255;
  const b = (num & 255) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

// Convert HSL back to CSS HSL string
function hslToString(h: number, s: number, l: number): string {
  return `hsl(${h % 360}, ${Math.min(100, Math.max(0, s))}%, ${Math.min(100, Math.max(0, l))}%)`;
}

/**
 * Derives a rich cinematic 4-color palette from a primary hex or track color
 */
export function derivePaletteFromHex(primaryHex: string = '#FF4E00'): TrackColorPalette {
  const { h, s, l } = hexToHSL(primaryHex);

  // Secondary color shift hue by 60deg or 120deg for rich gradient mesh
  const secondaryHue = (h + 50) % 360;
  const accentHue = (h + 180) % 360; // Complementary accent

  return {
    primary: primaryHex,
    secondary: hslToString(secondaryHue, Math.max(65, s), Math.max(30, Math.min(50, l))),
    accent: hslToString(accentHue, 85, 60),
    darkBg: hslToString(h, Math.min(40, s), 6) // Deep AMOLED base tint
  };
}

/**
 * Extracts average dominant color from image element using HTML5 Canvas
 */
export function extractImageColor(
  imageUrl: string,
  callback: (palette: TrackColorPalette) => void
): void {
  const img = new Image();
  img.crossOrigin = 'Anonymous';
  img.src = imageUrl;

  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        callback(derivePaletteFromHex('#FF4E00'));
        return;
      }
      ctx.drawImage(img, 0, 0, 16, 16);
      const data = ctx.getImageData(0, 0, 16, 16).data;

      let rSum = 0, gSum = 0, bSum = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        // Skip overly dark or bright pixels to get vibrant color
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const brightness = (r + g + b) / 3;
        if (brightness > 20 && brightness < 240) {
          rSum += r;
          gSum += g;
          bSum += b;
          count++;
        }
      }

      if (count > 0) {
        const avgR = Math.round(rSum / count);
        const avgG = Math.round(gSum / count);
        const avgB = Math.round(bSum / count);
        const hex = `#${((1 << 24) + (avgR << 16) + (avgG << 8) + avgB).toString(16).slice(1)}`;
        callback(derivePaletteFromHex(hex));
      } else {
        callback(derivePaletteFromHex('#FF4E00'));
      }
    } catch {
      callback(derivePaletteFromHex('#FF4E00'));
    }
  };

  img.onerror = () => {
    callback(derivePaletteFromHex('#FF4E00'));
  };
}
