import { canvasColors } from "../../../styles/canvas-colors";
import { useEffect, useRef } from "react";
import { clamp, createConvexGeometry, createMeshStrip, mixColor, projectPoint, rotatePoint, type RGBColor } from "./geometry";
import { contrastDepth, DepthBlurRenderer, VertexGlowRenderer } from "./rendering";

const COLORS: readonly RGBColor[] = [
  canvasColors.cyan,
  canvasColors.blue,
  canvasColors.violet,
];
const CLUSTERS = [{ x: 0.15, y: 0.16 }, { x: 0.79, y: 0.23 }];
const WHITE = canvasColors.white;

interface MeshBackgroundProps {
  className?: string;
  speed?: number;
  showLattice?: boolean;
  depthContrast?: number;
  density?: number;
  vertexGlow?: number;
  edgeGlow?: number;
  ambientGlow?: number;
  stripDepth?: number;
  stripPosition?: number;
  clusters?: readonly { x: number; y: number }[];
  colors?: readonly RGBColor[];
  edgeColor?: RGBColor;
  vertexColor?: RGBColor;
}

export function MeshBackground({
  className, showLattice = true, depthContrast = 2.9, speed = 0.12, density = 11, vertexGlow = 0.48, edgeGlow = 0.19,
  ambientGlow = 0.26, stripDepth = 0.29, stripPosition = 0.83,
  clusters = CLUSTERS, colors = COLORS, edgeColor = WHITE, vertexColor = WHITE,
}: MeshBackgroundProps) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const palette = colors.length ? colors : COLORS;
    const edges = new DepthBlurRenderer();
    const glow = new VertexGlowRenderer(palette, vertexGlow);
    const strip = createMeshStrip(clamp(Math.round(density), 3, 48), stripDepth);
    const shapes = clusters.map(position => ({ position, geometry: createConvexGeometry() }));
    const mist = document.createElement("canvas");
    mist.width = mist.height = 1024;
    const ambient = mist.getContext("2d");
    palette.forEach((color, i) => {
      if (!ambient) return;
      const x = ((i + 0.5) / palette.length) * 1024;
      const y = i % 2 ? 324 : 800;
      const gradient = ambient.createRadialGradient(x, y, 0, x, y, 448);
      gradient.addColorStop(0, mixColor(color, color, 0, clamp(ambientGlow, 0, 1)));
      gradient.addColorStop(1, mixColor(color, color, 0, 0));
      ambient.fillStyle = gradient;
      ambient.fillRect(0, 0, 1024, 1024);
    });

    let frame = 0;
    let width = 0;
    let height = 0;
    let visible = false;
    let time = 0;
    let previous = 0;
    let renderedAt = 0;
    const render = (now: number) => {
      if (visible && !motion.matches && now - renderedAt < 1000 / 30) {
        frame = requestAnimationFrame(render);
        return;
      }
      renderedAt = now;
      if (previous && !motion.matches) time += Math.min(50, now - previous) * 0.001 * speed;
      previous = now;
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const driftX = Math.sin(time * 0.7) * width * 0.03;
      const driftY = Math.cos(time * 0.53) * height * 0.02;
      const spreadX = width * (1.18 + Math.sin(time * 0.31) * 0.04);
      const spreadY = height * (1.12 + Math.cos(time * 0.47) * 0.025);
      ctx.drawImage(mist, (width - spreadX) / 2 + driftX,
        (height - spreadY) / 2 + driftY, spreadX, spreadY);
      const size = Math.min(width, height);
      const groups = [
        ...(showLattice ? [{ geometry: strip, x: width / 2, y: height * stripPosition, sx: width, sy: size, angle: time }] : []),
        ...shapes.map(({ position, geometry }, i) => ({
          geometry, x: width * position.x,
          y: height * position.y * (width < 600 ? 0.48 : 1),
          sx: size * 0.12, sy: size * 0.12, angle: time + i,
        })),
      ];
      groups.forEach(({ geometry, x, y, sx, sy, angle }, group) => {
        const points = geometry.vertices.map((point, i) => {
          const p = rotatePoint({ ...point, y: point.y + Math.sin(time * 2 + i) * 0.018 },
            { x: showLattice && group === 0 ? angle : angle * 0.53, y: showLattice && group === 0 ? Math.sin(angle) * 0.12 : angle, z: showLattice && group === 0 ? 0 : angle * 0.17 });
          return projectPoint({ x: p.x * sx, y: p.y * sy, z: p.z * sy }, x, y, size * 2);
        });
        const depthLimit = Math.max(1, ...points.map(point => Math.abs(point.z)));
        const samples = points.map((_, i) => glow.sample(group + i * 0.42 + time));
        points.forEach((point, i) => {
          const sample = samples[i];
          if (sample) glow.draw(ctx, point, contrastDepth(point.z, 0, depthLimit, depthContrast), sample, 1, 0.7);
        });
        ctx.globalAlpha = 1;
        geometry.edges.forEach(([a, b]) => {
          edges.draw(ctx, points[a], points[b], depthLimit, 0, depthContrast, 0.65,
            edgeColor, edgeColor, 0, undefined,
            edgeGlow > 0 ? samples[a]?.color : undefined,
            edgeGlow > 0 ? samples[b]?.color : undefined,
            edgeGlow > 0 ? glow.sample(group + (a + b) * 0.21 + time) : undefined);
        });
        points.forEach(point => glow.drawCore(ctx, point,
          contrastDepth(point.z, 0, depthLimit, depthContrast), vertexColor, 0.85));
        ctx.globalAlpha = 1;
      });
      if (visible && !motion.matches && speed !== 0) frame = requestAnimationFrame(render);
    };
    const restart = () => {
      cancelAnimationFrame(frame);
      previous = 0;
      renderedAt = 0;
      if (width && height) render(performance.now());
    };
    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      restart();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    resize.observe(canvas);
    intersection.observe(canvas);
    motion.addEventListener("change", restart);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", restart);
    };
  }, [showLattice, depthContrast, speed, density, vertexGlow, edgeGlow, ambientGlow, stripDepth, stripPosition, clusters, colors, edgeColor, vertexColor]);

  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
