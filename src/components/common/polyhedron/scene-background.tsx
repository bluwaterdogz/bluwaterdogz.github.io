import { canvasColors } from "@styles/canvas-colors";
import {
  clamp,
  mix,
  random,
  mixColor,
  projectPoint,
  createConvexGeometry,
  type Geometry,
  type RGBColor,
  type Point3D,
  rotatePoint,
  type Rotation,
} from "./geometry";
import { contrastDepth, DepthBlurRenderer, VertexGlowRenderer } from "./rendering";
import {
  CSSProperties,
  useEffect,
  useRef,
} from "react";

const DEFAULT_GLOW_COLORS: readonly RGBColor[] = [
  canvasColors.cyan, // teal
  canvasColors.cyan, // cyan
  canvasColors.violet, // blue
  canvasColors.violet, // violet
  canvasColors.violet, // soft purple
];

export type PolyhedraBackgroundProps = {
  className?: string;
  style?: CSSProperties;

  objectCount?: number;
  /** Number of objects guaranteed to use the upper half of the size range. */
  largeObjectCount?: number;

  minSize?: number;
  maxSize?: number;

  baseColor?: RGBColor;
  hoverColor?: RGBColor;
  rimLightColor?: RGBColor;
  /** Cyclic accent palette. Pass [] to disable palette accents. */
  glowColors?: readonly RGBColor[];
  /** 0 disables the additional glow; 1.25 is the default. Range 0–2. */
  glowIntensity?: number;
  /** Palette steps per second; 0 freezes the spatial color gradient. */
  colorShiftSpeed?: number;

  /** Local front-to-back lighting and focus contrast: 0–4. 1 = previous rendering. */
  depthContrast?: number;
  objectOpacity?: number;
  connectionOpacity?: number;

  connectionDistance?: number;

  /** @deprecated Retained for compatibility; pointer movement no longer applies forces. */
  mouseRepelRadius?: number;
  /** @deprecated Retained for compatibility; pointer movement no longer applies forces. */
  mouseRepelStrength?: number;

  hoverRadius?: number;

  wallBounce?: number;
  compressionAmount?: number;
  compressionRecovery?: number;
};

type PointerState = {
  x: number;
  y: number;
  active: boolean;
};

type InternalConfig = {
  objectCount: number;
  largeObjectCount: number;

  minSize: number;
  maxSize: number;

  minSpeed: number;
  maxSpeed: number;
  maxVelocity: number;
  damping: number;

  wallBounce: number;
  compressionAmount: number;
  compressionRecovery: number;
  minimumCompression: number;

  maxRotationSpeed: number;

  connectionDistance: number;

  baseColor: RGBColor;
  hoverColor: RGBColor;
  rimLightColor?: RGBColor;

  objectOpacity: number;
  connectionOpacity: number;

  objectLineWidth: number;
  connectionLineWidth: number;

  perspective: number;

  hoverRadius: number;
  hoverEase: number;

};

const distance2D = (
  x1: number,
  y1: number,
  x2: number,
  y2: number
) => {
  const dx = x2 - x1;
  const dy = y2 - y1;

  return Math.sqrt(dx * dx + dy * dy);
};

class Polyhedron {
  geometry: Geometry;

  size: number;

  x: number;
  y: number;

  vx: number;
  vy: number;

  rotation: Rotation;
  rotationVelocity: Rotation;

  depth: number;
  hoverMix: number;
  glowSeed = Math.random();
  private readonly glowNodes: number[];

  scaleX: number;
  scaleY: number;

  targetScaleX: number;
  targetScaleY: number;

  constructor(
    width: number,
    height: number,
    private config: InternalConfig,
    minSize = config.minSize,
    maxSize = config.maxSize,
  ) {
    this.geometry = createConvexGeometry();
    this.glowNodes = this.geometry.vertices.map(() => Math.random());
    this.size = random(minSize, maxSize);

    const safeWidth = Math.max(this.size, width - this.size);
    const safeHeight = Math.max(this.size, height - this.size);

    this.x = random(this.size, safeWidth);
    this.y = random(this.size, safeHeight);

    const direction = random(0, Math.PI * 2);
    const speed = random(config.minSpeed, config.maxSpeed);

    this.vx = Math.cos(direction) * speed;
    this.vy = Math.sin(direction) * speed;

    this.rotation = {
      x: random(0, Math.PI * 2),
      y: random(0, Math.PI * 2),
      z: random(0, Math.PI * 2),
    };

    this.rotationVelocity = {
      x: random(
        -config.maxRotationSpeed,
        config.maxRotationSpeed
      ),
      y: random(
        -config.maxRotationSpeed,
        config.maxRotationSpeed
      ),
      z: random(
        -config.maxRotationSpeed,
        config.maxRotationSpeed
      ),
    };

    this.depth = random(-180, 180);
    this.hoverMix = 0;

    this.scaleX = 1;
    this.scaleY = 1;

    this.targetScaleX = 1;
    this.targetScaleY = 1;
  }

  // Map positions between the usable travel ranges, rather than clamping
  // all objects to the same wall when the canvas shrinks.
  resizeBounds(oldWidth: number, oldHeight: number, width: number, height: number) {
    const radius = this.getCollisionRadius();
    const remap = (position: number, oldExtent: number, extent: number) => {
      const oldRoom = oldExtent - 2 * radius;
      const room = extent - 2 * radius;
      if (room <= 0) return extent / 2;
      const fraction = oldRoom > 0
        ? clamp((position - radius) / oldRoom, 0, 1)
        : 0.5;
      return radius + fraction * room;
    };
    this.x = remap(this.x, oldWidth, width);
    this.y = remap(this.y, oldHeight, height);
  }

  private getCollisionRadius() {
    return this.size * 0.92;
  }

  private updateHoverLighting(pointer: PointerState) {
    if (!pointer.active) {
      this.hoverMix = mix(
        this.hoverMix,
        0,
        this.config.hoverEase
      );

      return;
    }

    const dx = this.x - pointer.x;
    const dy = this.y - pointer.y;
    const distance = Math.sqrt(dx * dx + dy * dy) || 0.0001;

    const hoverTarget =
      distance < this.config.hoverRadius
        ? 1 - distance / this.config.hoverRadius
        : 0;

    this.hoverMix = mix(
      this.hoverMix,
      hoverTarget,
      this.config.hoverEase
    );
  }

  private limitVelocity() {
    const speed = Math.sqrt(
      this.vx * this.vx +
      this.vy * this.vy
    );

    if (speed <= this.config.maxVelocity) {
      return;
    }

    const ratio = this.config.maxVelocity / speed;

    this.vx *= ratio;
    this.vy *= ratio;
  }

  private compressOnImpact(
    axis: "x" | "y",
    impactSpeed: number
  ) {
    const compression = clamp(
      1 -
        impactSpeed *
          this.config.compressionAmount,

      this.config.minimumCompression,
      1
    );

    const stretch =
      1 + (1 - compression) * 0.32;

    if (axis === "x") {
      this.targetScaleX = Math.min(
        this.targetScaleX,
        compression
      );

      this.targetScaleY = Math.max(
        this.targetScaleY,
        stretch
      );

      this.rotationVelocity.y *= -1;
      this.rotationVelocity.z += random(
        -0.0025,
        0.0025
      );
    }

    if (axis === "y") {
      this.targetScaleY = Math.min(
        this.targetScaleY,
        compression
      );

      this.targetScaleX = Math.max(
        this.targetScaleX,
        stretch
      );

      this.rotationVelocity.x *= -1;
      this.rotationVelocity.z += random(
        -0.0025,
        0.0025
      );
    }
  }

  private handleWallCollisions(
    width: number,
    height: number
  ) {
    const radius = this.getCollisionRadius();

    let hitX = false;
    let hitY = false;

    let xImpactSpeed = 0;
    let yImpactSpeed = 0;

    // An axis without enough room must not produce repeated impacts.
    // Clamp positions, but bounce only when moving out through a wall.
    if (width <= radius * 2) {
      this.x = width / 2;
    } else if (this.x < radius) {
      this.x = radius;
      if (this.vx < 0) {
        xImpactSpeed = -this.vx;
        this.vx = xImpactSpeed * this.config.wallBounce;
        hitX = true;
      }
    } else if (this.x > width - radius) {
      this.x = width - radius;
      if (this.vx > 0) {
        xImpactSpeed = this.vx;
        this.vx = -xImpactSpeed * this.config.wallBounce;
        hitX = true;
      }
    }

    if (height <= radius * 2) {
      this.y = height / 2;
    } else if (this.y < radius) {
      this.y = radius;
      if (this.vy < 0) {
        yImpactSpeed = -this.vy;
        this.vy = yImpactSpeed * this.config.wallBounce;
        hitY = true;
      }
    } else if (this.y > height - radius) {
      this.y = height - radius;
      if (this.vy > 0) {
        yImpactSpeed = this.vy;
        this.vy = -yImpactSpeed * this.config.wallBounce;
        hitY = true;
      }
    }

    if (hitX) {
      this.compressOnImpact("x", xImpactSpeed);
    }

    if (hitY) {
      this.compressOnImpact("y", yImpactSpeed);
    }

    if (hitX && hitY) {
      const cornerImpact = Math.sqrt(
        xImpactSpeed * xImpactSpeed +
        yImpactSpeed * yImpactSpeed
      );

      const compression = clamp(
        1 -
          cornerImpact *
            this.config.compressionAmount *
            0.8,

        this.config.minimumCompression,
        1
      );

      this.targetScaleX = Math.min(
        this.targetScaleX,
        compression
      );

      this.targetScaleY = Math.min(
        this.targetScaleY,
        compression
      );

      this.rotationVelocity.x += random(
        -0.003,
        0.003
      );

      this.rotationVelocity.y += random(
        -0.003,
        0.003
      );

      this.rotationVelocity.z += random(
        -0.004,
        0.004
      );
    }
  }

  private recoverShape() {
    this.scaleX = mix(
      this.scaleX,
      this.targetScaleX,
      this.config.compressionRecovery
    );

    this.scaleY = mix(
      this.scaleY,
      this.targetScaleY,
      this.config.compressionRecovery
    );

    const recovery =
      this.config.compressionRecovery * 0.72;

    this.targetScaleX = mix(
      this.targetScaleX,
      1,
      recovery
    );

    this.targetScaleY = mix(
      this.targetScaleY,
      1,
      recovery
    );
  }

  update(
    pointer: PointerState,
    width: number,
    height: number
  ) {
    this.updateHoverLighting(pointer);
    this.limitVelocity();

    this.vx *= this.config.damping;
    this.vy *= this.config.damping;

    this.x += this.vx;
    this.y += this.vy;

    this.rotation.x += this.rotationVelocity.x;
    this.rotation.y += this.rotationVelocity.y;
    this.rotation.z += this.rotationVelocity.z;

    this.handleWallCollisions(width, height);
    // Collision impulses must never accumulate into runaway spinning.
    const maxRotation = this.config.maxRotationSpeed;
    this.rotationVelocity.x = clamp(this.rotationVelocity.x, -maxRotation, maxRotation);
    this.rotationVelocity.y = clamp(this.rotationVelocity.y, -maxRotation, maxRotation);
    this.rotationVelocity.z = clamp(this.rotationVelocity.z, -maxRotation, maxRotation);
    this.recoverShape();
  }

  private getProjectedVertices() {
    return this.geometry.vertices.map((vertex) => {
      const scaled: Point3D = {
        x:
          vertex.x *
          this.size *
          this.scaleX,

        y:
          vertex.y *
          this.size *
          this.scaleY,

        z:
          vertex.z * this.size,
      };

      const rotated = rotatePoint(
        scaled,
        this.rotation
      );

      return projectPoint(
        { ...rotated, z: rotated.z + this.depth },
        this.x,
        this.y,
        this.config.perspective
      );
    });
  }

  draw(ctx: CanvasRenderingContext2D, blurRenderer: DepthBlurRenderer, depthContrast: number, glow: VertexGlowRenderer, palettePhase: number, sceneScale: number, lightingBoost: number) {
    // Project geometry to CSS pixels; line widths and halos are not scene-scaled.
    const vertices = this.getProjectedVertices().map(v => ({ ...v, x: v.x * sceneScale, y: v.y * sceneScale }));
    const depthLimit = 180 + this.config.maxSize * 1.3;
    const opacity = this.config.objectOpacity * (1 + this.hoverMix * 0.35) * lightingBoost;
    const paletteSize = glow.colors.length;
    // A continuous spatial field anchored to the rotating geometry. Adjacent
    // vertices share the same palette field, and the field drifts slowly.
    const phase = this.glowSeed * paletteSize + palettePhase;
    const phases = this.geometry.vertices.map(v => phase + v.x * 0.65 + v.y * 0.32 + v.z * 0.22);
    const samples = phases.map(p => glow.sample(p));
    const used = new Set(this.geometry.edges.flat());
    if (glow.intensity > 0 && paletteSize) {
      ctx.save();
      for (const i of used) {
        const v = vertices[i];
        const depth = contrastDepth(v.z, this.depth, depthLimit, depthContrast);
        const strength = mix(0.55, 1.0, this.glowNodes[i] ** 1.5);
        if (samples[i]) glow.draw(ctx, v, depth, samples[i]!, strength, opacity);
      }
      ctx.restore();
    }
    // Far edges first; every edge uses the same continuous lighting function.
    const edges = this.geometry.edges.slice().sort(([a, b], [c, d]) =>
      (vertices[c].z + vertices[d].z) - (vertices[a].z + vertices[b].z));
    for (const [a, b] of edges) {
      blurRenderer.draw(ctx, vertices[a], vertices[b], depthLimit, this.depth, depthContrast, opacity,
        this.config.baseColor, this.config.hoverColor, this.hoverMix,
        this.config.rimLightColor, samples[a]?.color, samples[b]?.color,
        glow.sample((phases[a] + phases[b]) / 2));
    }
    if (glow.intensity > 0 && paletteSize) {
      ctx.save();
      for (const i of used) {
        const v = vertices[i];
        const depth = contrastDepth(v.z, this.depth, depthLimit, depthContrast);
        if (samples[i]) glow.drawCore(ctx, v, depth, samples[i]!.color, opacity);
      }
      ctx.restore();
    }
  }

}

export function PolyhedraBackground({
  className,
  style,

  objectCount = 7,
  largeObjectCount = 0,

  minSize = 70,
  maxSize = 120,

  baseColor = canvasColors.ink,
  hoverColor = canvasColors.violet,
  rimLightColor,
  glowColors = DEFAULT_GLOW_COLORS,
  glowIntensity = 1.85,
  colorShiftSpeed = 0.075,

  depthContrast = 2.9,
  objectOpacity = 0.64,
  connectionOpacity = 0.11,

  connectionDistance = 270,


  hoverRadius = 165,

  wallBounce = 0.94,
  compressionAmount = 0.14,
  compressionRecovery = 0.08,
}: PolyhedraBackgroundProps) {
  const canvasRef =
    useRef<HTMLCanvasElement | null>(null);
  // Stable value key: inline arrays with unchanged RGB values do not restart the simulation.
  const glowPaletteKey = JSON.stringify(glowColors
    .filter(c => [c.r, c.g, c.b].every(Number.isFinite)).slice(0, 8)
    .map(c => ({ r: clamp(c.r, 0, 255), g: clamp(c.g, 0, 255), b: clamp(c.b, 0, 255) })));
  const contrastRef = useRef(clamp(depthContrast, 0, 4));
  const shiftSpeedRef = useRef(0.075);
  useEffect(() => {
    shiftSpeedRef.current = clamp(Number.isFinite(colorShiftSpeed) ? colorShiftSpeed : 0.075, 0, 2);
  }, [colorShiftSpeed]);
  const redrawStaticRef = useRef<() => void>(() => {});
  useEffect(() => {
    contrastRef.current = clamp(Number.isFinite(depthContrast) ? depthContrast : 2.9, 0, 4);
    redrawStaticRef.current();
  }, [depthContrast]);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const ctx = canvas.getContext("2d", {
      alpha: true,
    });

    if (!ctx) {
      return;
    }

    const config: InternalConfig = {
      objectCount: clamp(Math.floor(objectCount), 0, 24),
      largeObjectCount: clamp(Math.floor(largeObjectCount), 0, Math.floor(objectCount)),

      minSize,
      maxSize,

      minSpeed: 0.08,
      maxSpeed: 0.18,
      maxVelocity: 2.2,
      damping: 0.997,

      wallBounce,
      compressionAmount,
      compressionRecovery,
      minimumCompression: 0.76,

      maxRotationSpeed: 0.0035,

      connectionDistance,

      baseColor,
      hoverColor,
      rimLightColor,

      objectOpacity,
      connectionOpacity,

      objectLineWidth: 1.15,
      connectionLineWidth: 0.85,

      perspective: 760,

      hoverRadius,
      hoverEase: 0.09,

    };

    const pointer: PointerState = {
      x: 0,
      y: 0,
      active: false,
    };

    let width = 0;
    let height = 0;
    let dpr = 1;
    let sceneScale = 1;
    let lightingBoost = 1;
    let drawable = false;
    let animationFrame = 0;
    let lastFrame = 0;
    let palettePhase = 0;
    let visible = true;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const blurRenderer = new DepthBlurRenderer();
    const glowRenderer = new VertexGlowRenderer(JSON.parse(glowPaletteKey), clamp(Number.isFinite(glowIntensity) ? glowIntensity : 1.85, 0, 2));

    let objects: Polyhedron[] = [];

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const cssWidth = rect.width;
      const cssHeight = rect.height;
      // Preserve the last valid simulation state if the element is hidden
      // or temporarily collapsed during a layout transition.
      drawable = cssWidth >= 2 && cssHeight >= 2;
      pointer.active = false;
      if (!drawable) {
        if (canvas.width !== 1) canvas.width = 1;
        if (canvas.height !== 1) canvas.height = 1;
        lastFrame = 0;
        return;
      }

      // Keep enough room for wall collisions in simulation space. Only
      // scale the rendered scene down on very constrained viewports.
      const minSceneExtent = Math.max(1, config.maxSize * 2.75);
      const oldWidth = width;
      const oldHeight = height;
      sceneScale = Math.min(1, cssWidth / minSceneExtent, cssHeight / minSceneExtent);
      // Compensate for a compact mobile composition without changing desktop lighting.
      lightingBoost = 1 + 0.45 * clamp((640 - cssWidth) / 240, 0, 1);
      width = cssWidth / sceneScale;
      height = cssHeight / sceneScale;
      if (oldWidth > 0 && oldHeight > 0 && (oldWidth !== width || oldHeight !== height)) {
        for (const object of objects) {
          object.resizeBounds(oldWidth, oldHeight, width, height);
        }
      }

      // Keep the existing Retina rendering and backing-pixel budget.
      dpr = Math.min(Math.max(1.5, (window.devicePixelRatio || 1) * 1.125), 2.5,
        Math.sqrt(6_000_000 / Math.max(1, cssWidth * cssHeight)));
      const pixelWidth = Math.max(1, Math.floor(cssWidth * dpr));
      const pixelHeight = Math.max(1, Math.floor(cssHeight * dpr));
      if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
      if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
      ctx.setTransform(pixelWidth / cssWidth, 0, 0, pixelHeight / cssHeight, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "low";
    };

    const createObjects = () => {
      if (!drawable) return;
      const positionedObjects: Polyhedron[] = [];
      const largeSizeFloor = mix(config.minSize, config.maxSize, 0.55);
      for (let index = 0; index < config.objectCount; index++) {
        // Generate exactly one geometry per object; only retry position.
        const candidate = index < config.largeObjectCount
          ? new Polyhedron(width, height, config, largeSizeFloor, config.maxSize)
          : new Polyhedron(width, height, config, config.minSize, largeSizeFloor);
        candidate.glowSeed = (index + random(0, 0.35)) / Math.max(1, config.objectCount);
        candidate.depth = mix(-160, 160, config.objectCount > 1 ? index / (config.objectCount - 1) : 0.5) + random(-15, 15);
        let bestX = candidate.x, bestY = candidate.y;
        let bestClearance = -Infinity;
        for (let attempt = 0; attempt < 24; attempt++) {
          const clearance = positionedObjects.reduce((minimum, existing) => Math.min(minimum, distance2D(candidate.x, candidate.y, existing.x, existing.y) - (candidate.size + existing.size) * 0.92), Infinity);
          if (clearance > bestClearance) {
            bestX = candidate.x; bestY = candidate.y; bestClearance = clearance;
          }
          if (clearance >= 0) break;
          candidate.x = random(candidate.size, Math.max(candidate.size, width - candidate.size));
          candidate.y = random(candidate.size, Math.max(candidate.size, height - candidate.size));
        }
        candidate.x = bestX; candidate.y = bestY;
        positionedObjects.push(candidate);
      }
      objects = positionedObjects.sort((a, b) => b.depth - a.depth);
    };

    const drawConnections = () => {
      ctx.save();

      ctx.lineWidth =
        config.connectionLineWidth;

      ctx.lineCap = "round";

      for (
        let i = 0;
        i < objects.length;
        i++
      ) {
        for (
          let j = i + 1;
          j < objects.length;
          j++
        ) {
          const first = objects[i];
          const second = objects[j];

          const distance = distance2D(
            first.x,
            first.y,
            second.x,
            second.y
          );

          if (
            distance >=
            config.connectionDistance
          ) {
            continue;
          }

          const alpha =
            (1 -
              distance /
                config.connectionDistance) *
            config.connectionOpacity * mix(0.85, 0.3, clamp((first.depth + second.depth + 360) / 720, 0, 1));

          const hoverMix = Math.max(
            first.hoverMix,
            second.hoverMix
          );

          ctx.strokeStyle = mixColor(
            config.baseColor,
            config.hoverColor,
            hoverMix,
            alpha
          );

          ctx.beginPath();
          ctx.moveTo(first.x * sceneScale, first.y * sceneScale);
          ctx.lineTo(second.x * sceneScale, second.y * sceneScale);
          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const render = () => {
      if (!drawable) return;
      ctx.clearRect(0, 0, width * sceneScale, height * sceneScale);
      drawConnections();
      for (const object of objects) object.draw(ctx, blurRenderer, contrastRef.current, glowRenderer, palettePhase, sceneScale, lightingBoost);
    };
    redrawStaticRef.current = () => { if (visible && reducedMotion.matches) render(); };
    const animate = (now: number) => {
      animationFrame = window.requestAnimationFrame(animate);
      if (!visible || reducedMotion.matches || document.hidden || !drawable) { lastFrame = 0; return; }
      // 30 FPS render budget; two original simulation steps per frame.
      const interval = 1000 / 30;
      const elapsed = now - lastFrame;
      if (lastFrame && elapsed < interval - 0.5) return;
      lastFrame = !lastFrame || elapsed > interval * 3 ? now : now - Math.max(0, elapsed - interval);
      palettePhase += shiftSpeedRef.current / 30;
      for (const object of objects) {
        object.update(pointer, width, height);
        object.update(pointer, width, height);
      }
      render();
    };

    const handlePointerMove = (
      event: PointerEvent
    ) => {
      const rect =
        canvas.getBoundingClientRect();

      pointer.x = (event.clientX - rect.left) / sceneScale;

      pointer.y = (event.clientY - rect.top) / sceneScale;

      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    const resizeObserver =
      new ResizeObserver(() => {
        resize();

        if (objects.length === 0) {
          createObjects();
        }
        if (reducedMotion.matches) render();
      });

    resizeObserver.observe(canvas);
    const intersectionObserver = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible && reducedMotion.matches) render();
        }) : null;
    intersectionObserver?.observe(canvas);

    canvas.addEventListener(
      "pointermove",
      handlePointerMove
    );

    canvas.addEventListener(
      "pointerleave",
      handlePointerLeave
    );

    window.addEventListener(
      "blur",
      handlePointerLeave
    );

    resize();
    createObjects();
    render();
    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      redrawStaticRef.current = () => {};
      window.cancelAnimationFrame(
        animationFrame
      );

      resizeObserver.disconnect();
      intersectionObserver?.disconnect();

      canvas.removeEventListener(
        "pointermove",
        handlePointerMove
      );

      canvas.removeEventListener(
        "pointerleave",
        handlePointerLeave
      );

      window.removeEventListener(
        "blur",
        handlePointerLeave
      );
    };
  }, [
    objectCount,
    largeObjectCount,
    minSize,
    maxSize,
    baseColor.r, baseColor.g, baseColor.b,
    hoverColor.r, hoverColor.g, hoverColor.b,
    rimLightColor?.r, rimLightColor?.g, rimLightColor?.b,
    glowPaletteKey, glowIntensity,
    objectOpacity,
    connectionOpacity,
    connectionDistance,
    hoverRadius,
    wallBounce,
    compressionAmount,
    compressionRecovery,
  ]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        display: "block",
        width: "100%",
        height: "100%",
        background: "transparent",
        ...style,
      }}
    />
  );
}
