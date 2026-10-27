/** WCAG relative luminance of a `#rrggbb` (or `#rgb`) hex string. */
function luminance(hex: string): number {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(full.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * Ink or chalk — whichever reads better on the given background.
 * Keeps stickers, badges and buttons legible on any accent color
 * (WCAG AA for small text) without hardcoding a text color per use.
 */
export function readableText(bg: string): string {
  return contrast(bg, "#211D19") >= contrast(bg, "#FFFDF7")
    ? "#211D19"
    : "#FFFDF7";
}
