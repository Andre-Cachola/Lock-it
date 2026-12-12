import * as THREE from "three";
import { pad2 } from "@/lib/locker";

const cache = new Map<string, THREE.CanvasTexture>();
let fontsReady: Promise<void> | null = null;

function stencilFamily() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--font-stencil").trim();
  return v || "Impact, sans-serif";
}

function whenFonts() {
  if (!fontsReady) {
    const fam = stencilFamily();
    fontsReady = Promise.all([
      document.fonts.load(`800 200px ${fam}`),
      document.fonts.load(`700 60px ${fam}`),
    ]).then(() => undefined, () => undefined);
  }
  return fontsReady;
}

function make(key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D, fam: string) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const paint = () => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, stencilFamily());
    tex.needsUpdate = true;
  };
  paint();
  whenFonts().then(paint);
  cache.set(key, tex);
  return tex;
}

/** Front face of a door: blue sheet, stencilled number, vent slots. */
export function doorTexture(n: number) {
  return make(`door-${n}`, 512, 512, (ctx, fam) => {
    const g = ctx.createLinearGradient(0, 0, 512, 512);
    g.addColorStop(0, "#1d5a8e");
    g.addColorStop(1, "#164977");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    // pressed border
    ctx.strokeStyle = "rgba(255,255,255,0.10)";
    ctx.lineWidth = 6;
    ctx.strokeRect(22, 22, 468, 468);

    ctx.fillStyle = "#ffffff";
    ctx.textBaseline = "alphabetic";
    ctx.font = `800 190px ${fam}`;
    ctx.fillText(pad2(n), 52, 220);

    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = `700 34px ${fam}`;
    ctx.fillText("LOCKIT", 58, 270);

    // vent slots
    ctx.fillStyle = "#0c1c2a";
    for (let i = 0; i < 5; i++) {
      roundRect(ctx, 58, 372 + i * 22, 210, 9, 4.5);
    }
  });
}

/** Small icon printed on the ID tap zone. */
export function tapTexture() {
  return make("tap", 128, 192, (ctx) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 128, 192);
    ctx.strokeStyle = "#12283e";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(40, 96, 22 + i * 22, -Math.PI / 3.2, Math.PI / 3.2);
      ctx.stroke();
    }
  });
}

export function platformTexture() {
  return make("platform", 2048, 96, (ctx, fam) => {
    ctx.fillStyle = "#12283e";
    ctx.fillRect(0, 0, 2048, 96);
    ctx.fillStyle = "rgba(255,255,255,0.85)";
    ctx.font = `800 54px ${fam}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("L O C K I T", 1024, 52);
  });
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.fill();
}
