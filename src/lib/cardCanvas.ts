"use client";
/** Shared helpers for 1080x1920 (9:16) WhatsApp status cards. */

export const W = 1080;
export const H = 1920;

export type Theme = { top: string; bottom: string; accent: string; ink: string; soft: string };

export const THEMES = {
  day: { top: "#2f8a4d", bottom: "#174d2c", accent: "#efb02b", ink: "#ffffff", soft: "#e9f5ec" },
  week: { top: "#1f5f73", bottom: "#123845", accent: "#ffd27a", ink: "#ffffff", soft: "#e3f1f5" },
  month: { top: "#7a2f4a", bottom: "#3e1526", accent: "#ffcf6b", ink: "#ffffff", soft: "#f8e6ec" },
} satisfies Record<string, Theme>;

export async function newCard(theme: Theme) {
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const family = getComputedStyle(document.body).fontFamily;
  await Promise.all([
    document.fonts.load(`700 60px ${family}`, "தமிழ்"),
    document.fonts.load(`400 40px ${family}`, "தமிழ்"),
  ]).catch(() => {});
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, theme.top);
  bg.addColorStop(1, theme.bottom);
  g.fillStyle = bg;
  g.fillRect(0, 0, W, H);
  // kolam dots
  g.fillStyle = "rgba(255,255,255,0.08)";
  for (let y = 40; y < H; y += 80)
    for (let x = 40; x < W; x += 80) {
      g.beginPath();
      g.arc(x, y, 5, 0, Math.PI * 2);
      g.fill();
    }
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  const font = (weight: number, size: number) => `${weight} ${size}px ${family}`;
  return { c, g, font };
}

/** Draw the Kili that is on the page (with its outfit), colours resolved. */
export async function drawKili(g: CanvasRenderingContext2D, x: number, y: number, w: number) {
  const live = document.querySelector("svg[data-kili]");
  if (!live) return;
  // A still pose for the card: drop the parts that only show while flying or sleeping.
  const svg = live.cloneNode(true) as SVGSVGElement;
  svg.querySelectorAll(".k-wing-far, .k-wing-open, .k-eye-shut, .k-zzz").forEach((n) => n.remove());
  // Kili's parts are paintings: put them inside the SVG so the canvas can draw them.
  await Promise.all(
    [...svg.querySelectorAll("image")].map(async (im) => {
      const href = im.getAttribute("href");
      if (!href || href.startsWith("data:")) return;
      try {
        const blob = await (await fetch(href)).blob();
        const data = await new Promise<string>((res) => {
          const r = new FileReader();
          r.onload = () => res(String(r.result));
          r.readAsDataURL(blob);
        });
        im.setAttribute("href", data);
      } catch {
        /* drawn without that part */
      }
    }),
  );
  const css = getComputedStyle(document.documentElement);
  const markup = svg.outerHTML
    .replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim() || "#000")
    .replace(/class="[^"]*"/g, "")
    .replace(/^<svg([^>]*?)\s(width|height)="[^"]*"([^>]*?)\s(width|height)="[^"]*"/, "<svg$1$3")
    .replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="220"');
  const img = new Image();
  const url = URL.createObjectURL(new Blob([markup], { type: "image/svg+xml" }));
  await new Promise<void>((res) => {
    img.onload = () => res();
    img.onerror = () => res();
    img.src = url;
  });
  if (img.complete && img.naturalWidth) g.drawImage(img, x, y, w, (w * 220) / 200);
  URL.revokeObjectURL(url);
}

export function wrap(g: CanvasRenderingContext2D, text: string, max: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const next = cur ? `${cur} ${w}` : w;
    if (g.measureText(next).width > max && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Cut a single line to fit, adding "…". */
export function fit(g: CanvasRenderingContext2D, text: string, max: number): string {
  if (g.measureText(text).width <= max) return text;
  let s = text;
  while (s.length > 1 && g.measureText(`${s}…`).width > max) s = s.slice(0, -1);
  return `${s}…`;
}

export function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
}

const MOOD_FILL = ["#c9d3e6", "#d7dfc9", "#f3e2a6", "#bfe3a8", "#ffd27a"];

/** A small mood face, same look as the in-app MoodFace. */
export function drawMood(g: CanvasRenderingContext2D, cx: number, cy: number, r: number, mood: number) {
  const s = r / 20;
  g.save();
  g.fillStyle = MOOD_FILL[mood - 1];
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#1d2a22";
  for (const dx of [-6.5, 6.5]) {
    g.beginPath();
    g.arc(cx + dx * s, cy - 4 * s, 2.4 * s, 0, Math.PI * 2);
    g.fill();
  }
  g.strokeStyle = "#1d2a22";
  g.lineWidth = 2.2 * s;
  g.lineCap = "round";
  g.beginPath();
  const bend = [-7, -3, 0, 6, 10][mood - 1] * s;
  g.moveTo(cx - 7 * s, cy + 7 * s);
  g.quadraticCurveTo(cx, cy + 7 * s + bend, cx + 7 * s, cy + 7 * s);
  g.stroke();
  g.restore();
}

export async function toBlob(c: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((r) => c.toBlob(r, "image/png"));
}

/** Share through the phone's share sheet (WhatsApp status), or save the image. */
export async function shareOrSave(blob: Blob, name: string, text: string): Promise<"shared" | "saved" | "cancel"> {
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], text });
      return "shared";
    } catch {
      return "cancel";
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  return "saved";
}
