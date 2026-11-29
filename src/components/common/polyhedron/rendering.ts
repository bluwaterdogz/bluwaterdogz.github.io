import { canvasColors } from "../../../styles/canvas-colors";
import { clamp, mix, mixColor, blendRGB, type Point2D, type RGBColor } from "./geometry";

const WHITE = canvasColors.white;

const softWeight = (depth: number) => {
  const t = clamp((depth - 0.10) / 0.62, 0, 1);
  return t * t * (3 - 2 * t);
};
const depthBrightness = (depth: number) => Math.exp(-3.5 * Math.pow(depth, 1.65));

// Preserve the center depth of each object, amplify only the local depth
// difference, and approach the near/far bounds smoothly without clipping.
export const contrastDepth = (z: number, centerZ: number, limit: number, contrast: number) => {
  const center = clamp((centerZ + limit) / (2 * limit), 0, 1);
  const depth = clamp((z + limit) / (2 * limit), 0, 1);
  const delta = depth - center;
  const headroom = delta < 0 ? center : 1 - center;
  if (headroom < 1e-6 || Math.abs(delta) < 1e-6 || contrast === 0) return center;
  const fraction = clamp(Math.abs(delta) / headroom, 0, 1);
  return clamp(center + Math.sign(delta) * headroom * (1 - Math.pow(1 - fraction, contrast)), 0, 1);
};

// One cached depth/coverage texture per hover color. X encodes depth;
// Y encodes a Gaussian cross-section in screen pixels. An entire edge
// samples a continuous interval of this texture, without depth-band seams.
export class DepthBlurRenderer {
  constructor(private readonly blurOpacity = 1) {}
  private cache = new Map<number, HTMLCanvasElement>();
  private accentCache = new Map<RGBColor, HTMLCanvasElement>();
  private readonly textureWidth = 512;
  private readonly textureHeight = 256;
  private readonly halfWidth = 12;

  private texture(base: RGBColor, hover: RGBColor, hoverMix: number, rim?: RGBColor, accent?: RGBColor) {
    const step = Math.round(clamp(hoverMix, 0, 1) * 32);
    const existing = accent ? this.accentCache.get(accent) : this.cache.get(step);
    if (existing) return existing;
    const canvas = document.createElement("canvas");
    canvas.width = this.textureWidth;
    canvas.height = this.textureHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const image = ctx.createImageData(canvas.width, canvas.height);
    const color = {
      r: mix(base.r, hover.r, step / 32),
      g: mix(base.g, hover.g, step / 32),
      b: mix(base.b, hover.b, step / 32),
    };
    for (let x = 0; x < canvas.width; x++) {
      const depth = x / (canvas.width - 1);
      // Sharp, luminous near lines; progressively wider and dimmer far lines.
      const sigma = 0.52 + 2.66 * Math.pow(depth, 1.65);
      const peak = depthBrightness(depth) * softWeight(depth);
      const rimMix = rim ? 0.30 * Math.pow(1 - depth, 2) : 0;
      const whitening = 0;
      // Accent textures are independent of hover and phase, so their cache
      // remains bounded. Hover still changes the sharp core and overall opacity.
      const pale = accent ? blendRGB(accent, WHITE, 0.12) : blendRGB(blendRGB(color, rim ?? color, rimMix), WHITE, whitening);
      const {r, g, b} = pale;
      for (let y = 0; y < canvas.height; y++) {
        const offset = ((y + 0.5) / canvas.height * 2 - 1) * this.halfWidth;
        const coverage = Math.exp(-0.5 * (offset / sigma) ** 2);
        const i = (y * canvas.width + x) * 4;
        image.data[i] = r;
        image.data[i + 1] = g;
        image.data[i + 2] = b;
        image.data[i + 3] = Math.round(255 * peak * coverage);
      }
    }
    ctx.putImageData(image, 0, 0);
    if (accent) this.accentCache.set(accent, canvas);
    else this.cache.set(step, canvas);
    return canvas;
  }

  draw(ctx: CanvasRenderingContext2D, start: Point2D, end: Point2D,
    depthLimit: number, centerZ: number, depthContrast: number, alpha: number, base: RGBColor, hover: RGBColor,
    hoverMix: number, rim?: RGBColor, glowStart?: RGBColor, glowEnd?: RGBColor, softAccent?: PaletteSample) {
    // Always map the source from near to far, reversing the edge as needed.
    if (start.z > end.z) { [start, end] = [end, start]; [glowStart, glowEnd] = [glowEnd, glowStart]; }
    const dx = end.x - start.x, dy = end.y - start.y;
    const length = Math.hypot(dx, dy);
    if (length < 0.001) return;
    // Linear interpolation in projected screen space approximates perspective
    // depth smoothly across the entire edge.
    const near = contrastDepth(start.z, centerZ, depthLimit, depthContrast);
    const far = contrastDepth(end.z, centerZ, depthLimit, depthContrast);
    // Draw the softer layer only where it contributes. No Canvas filters.
    const texture = far > 0.10 ? this.texture(base, hover, hoverMix, rim, softAccent?.a) : null;
    const secondTexture = texture && softAccent && softAccent.a !== softAccent.b && softAccent.t > 0.001
      ? this.texture(base, hover, hoverMix, rim, softAccent.b) : null;
    const span = Math.max(1, (far - near) * (this.textureWidth - 1));
    const center = 0.5 + (near + far) * 0.5 * (this.textureWidth - 1);
    const sourceX = clamp(center - span / 2, 0, this.textureWidth - span);
    if (texture) {
      ctx.save();
      ctx.translate(start.x, start.y);
      ctx.rotate(Math.atan2(dy, dx));
      const weight = secondTexture ? softAccent!.t : 0;
      ctx.globalAlpha = clamp(alpha * (1 - weight) * this.blurOpacity, 0, 1);
      ctx.drawImage(texture, sourceX, 0, span, this.textureHeight,
        0, -this.halfWidth, length, this.halfWidth * 2);
      if (secondTexture) {
        ctx.globalAlpha = clamp(alpha * weight * this.blurOpacity, 0, 1);
        ctx.drawImage(secondTexture, sourceX, 0, span, this.textureHeight,
          0, -this.halfWidth, length, this.halfWidth * 2);
      }
      ctx.restore();
    }
    // Native antialiased line: interpolate lighting continuously at the
    // endpoints and intermediate stops. Width follows average edge depth.
    if (near >= 0.72) return;
    const color = {
      r: mix(base.r, hover.r, hoverMix),
      g: mix(base.g, hover.g, hoverMix),
      b: mix(base.b, hover.b, hoverMix),
    };
    const gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
    for (const t of [0, 0.25, 0.5, 0.75, 1]) {
      const depth = mix(near, far, t);
      const rimMix = rim ? 0.30 * (1 - depth) ** 2 : 0;
      const accentA = glowStart ?? color, accentB = glowEnd ?? color;
      const accent = { r: mix(accentA.r, accentB.r, t), g: mix(accentA.g, accentB.g, t), b: mix(accentA.b, accentB.b, t) };
      const lit = { r: mix(color.r, rim?.r ?? color.r, rimMix), g: mix(color.g, rim?.g ?? color.g, rimMix), b: mix(color.b, rim?.b ?? color.b, rimMix) };
      const whitening = glowStart && glowEnd ? 0.19 : 0;
      const accentMix = glowStart && glowEnd ? 0.96 : 0;
      const pale = { r: mix(mix(lit.r, accent.r, accentMix), 255, whitening), g: mix(mix(lit.g, accent.g, accentMix), 255, whitening), b: mix(mix(lit.b, accent.b, accentMix), 255, whitening) };
      gradient.addColorStop(t, mixColor(pale, pale, 0,
        clamp(alpha * (glowStart && glowEnd ? 1.22 : 1) * depthBrightness(depth) * (1 - softWeight(depth)), 0, 1)));
    }
    ctx.lineWidth = mix(1.65, 0.72, (near + far) / 2);
    ctx.lineCap = "round";
    ctx.strokeStyle = gradient;
    strokeEdge(ctx, start, end);
  }
}

// Small, reusable sprites: no per-frame blur, shadowBlur, or full-screen pass.
export type PaletteSample = { a: RGBColor; b: RGBColor; t: number; index: number; next: number; color: RGBColor };
export class VertexGlowRenderer {
  readonly colors: readonly RGBColor[];
  private readonly sprites: HTMLCanvasElement[];
  constructor(colors: readonly RGBColor[], readonly intensity: number, private readonly sampleWithoutGlow = false) {
    this.colors = colors;
    this.sprites = intensity > 0 ? colors.map(color => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 128;
      const ctx = canvas.getContext("2d");
      if (!ctx) return canvas;
      const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      const white = canvasColors.white;
      gradient.addColorStop(0, mixColor(color, white, 0.98, 1));
      gradient.addColorStop(0.075, mixColor(color, white, 0.92, 1));
      gradient.addColorStop(0.16, mixColor(color, white, 0.40, 0.86));
      gradient.addColorStop(0.29, mixColor(color, white, 0.18, 0.58));
      gradient.addColorStop(0.50, mixColor(color, white, 0.08, 0.26));
      gradient.addColorStop(0.76, mixColor(color, white, 0.03, 0.065));
      gradient.addColorStop(1, mixColor(color, color, 0, 0));
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 128, 128);
      return canvas;
    }) : [];
  }
  sample(phase: number): PaletteSample | undefined {
    const n = this.colors.length;
    if (!n || (!this.sampleWithoutGlow && this.intensity <= 0)) return undefined;
    const wrapped = ((phase % n) + n) % n;
    const index = Math.floor(wrapped), next = (index + 1) % n;
    const t = wrapped - index;
    const a = this.colors[index], b = this.colors[next];
    return { a, b, t, index, next, color: blendRGB(a, b, t) };
  }
  draw(ctx: CanvasRenderingContext2D, vertex: Point2D, depth: number, sample: PaletteSample,
    strength: number, opacity: number) {
    const alpha = clamp(this.intensity * opacity * strength * 1.65 * Math.pow(depthBrightness(depth), 1.10), 0, 1);
    if (alpha < 0.008) return;
    const radius = mix(17.5, 23.0, depth) * strength ** 0.25;
    const x = vertex.x - radius, y = vertex.y - radius, size = radius * 2;
    const t = sample.index === sample.next ? 0 : sample.t;
    ctx.globalAlpha = alpha * (1 - t);
    ctx.drawImage(this.sprites[sample.index], x, y, size, size);
    if (t > 0.001) {
      ctx.globalAlpha = alpha * t;
      ctx.drawImage(this.sprites[sample.next], x, y, size, size);
    }
  }
  drawCore(ctx: CanvasRenderingContext2D, vertex: Point2D, depth: number, accent: RGBColor, opacity: number) {
    if (!accent) return;
    // Native antialiased circles at the bright vertices. Their sharp cores
    // disappear continuously into the existing soft halo with depth.
    const alpha = clamp(this.intensity * opacity * 3.8 * depthBrightness(depth) * (1 - softWeight(depth)), 0, 1);
    if (alpha < 0.008) return;
    const radius = mix(2.55, 1.15, depth);
    ctx.fillStyle = mixColor(accent, canvasColors.white, 0.96, alpha);
    fillVertex(ctx, vertex, radius);
  }
}


export function strokeEdge(ctx: CanvasRenderingContext2D, start: Pick<Point2D, "x" | "y">, end: Pick<Point2D, "x" | "y">) {
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
}

export function fillVertex(ctx: CanvasRenderingContext2D, point: Pick<Point2D, "x" | "y">, radius: number) {
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.fill();
}
