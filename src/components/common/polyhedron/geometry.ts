export type Point3D = {
  x: number;
  y: number;
  z: number;
};

export type Point2D = {
  x: number;
  y: number;
  scale: number;
  z: number;
};

export type Rotation = Point3D;

export type Geometry = {
  vertices: Point3D[];
  edges: Array<[number, number]>;
};

export type RGBColor = {
  r: number;
  g: number;
  b: number;
};

export const random = (min: number, max: number) =>
  Math.random() * (max - min) + min;

const randomInt = (min: number, max: number) =>
  Math.floor(random(min, max + 1));

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export const mix = (a: number, b: number, amount: number) =>
  a + (b - a) * amount;

export const mixColor = (
  colorA: RGBColor,
  colorB: RGBColor,
  amount: number,
  alpha = 1
) => {
  const r = Math.round(mix(colorA.r, colorB.r, amount));
  const g = Math.round(mix(colorA.g, colorB.g, amount));
  const b = Math.round(mix(colorA.b, colorB.b, amount));

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const subtract = (a: Point3D, b: Point3D): Point3D => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

export const cross = (a: Point3D, b: Point3D): Point3D => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

export const dot = (a: Point3D, b: Point3D) =>
  a.x * b.x + a.y * b.y + a.z * b.z;

export const rotatePoint = (
  point: Point3D,
  rotation: Rotation
): Point3D => {
  let { x, y, z } = point;

  const cosX = Math.cos(rotation.x);
  const sinX = Math.sin(rotation.x);

  const cosY = Math.cos(rotation.y);
  const sinY = Math.sin(rotation.y);

  const cosZ = Math.cos(rotation.z);
  const sinZ = Math.sin(rotation.z);

  const rotatedY = y * cosX - z * sinX;
  const rotatedZ = y * sinX + z * cosX;

  y = rotatedY;
  z = rotatedZ;

  const rotatedX = x * cosY + z * sinY;
  const rotatedZ2 = -x * sinY + z * cosY;

  x = rotatedX;
  z = rotatedZ2;

  const finalX = x * cosZ - y * sinZ;
  const finalY = x * sinZ + y * cosZ;

  return {
    x: finalX,
    y: finalY,
    z,
  };
};

export const projectPoint = (
  point: Point3D,
  centerX: number,
  centerY: number,
  perspective: number
): Point2D => {
  const denominator = Math.max(100, perspective + point.z);
  const scale = perspective / denominator;

  return {
    x: centerX + point.x * scale,
    y: centerY + point.y * scale,
    scale,
    z: point.z,
  };
};

const makeRandomPoints = (vertexCount?: number): Point3D[] => {
  const count = vertexCount == null ? randomInt(8, 13) : clamp(Math.round(vertexCount), 8, 24);
  const points: Point3D[] = [];

  const scaleX = random(0.78, 1.3);
  const scaleY = random(0.78, 1.3);
  const scaleZ = random(0.78, 1.3);

  for (let index = 0; index < count; index++) {
    const theta = random(0, Math.PI * 2);
    const phi = Math.acos(random(-1, 1));
    const radius = random(0.72, 1);

    points.push({
      x:
        Math.sin(phi) *
        Math.cos(theta) *
        radius *
        scaleX,

      y:
        Math.sin(phi) *
        Math.sin(theta) *
        radius *
        scaleY,

      z:
        Math.cos(phi) *
        radius *
        scaleZ,
    });
  }

  return points;
};

const computeConvexHullEdges = (
  points: Point3D[]
): Array<[number, number]> => {
  const epsilon = 0.000001;
  const edges = new Set<string>();
  const count = points.length;

  for (let i = 0; i < count; i++) {
    for (let j = i + 1; j < count; j++) {
      for (let k = j + 1; k < count; k++) {
        const a = points[i];
        const b = points[j];
        const c = points[k];

        const ab = subtract(b, a);
        const ac = subtract(c, a);
        const normal = cross(ab, ac);

        const normalLengthSquared =
          normal.x * normal.x +
          normal.y * normal.y +
          normal.z * normal.z;

        if (normalLengthSquared < epsilon) {
          continue;
        }

        let positive = 0;
        let negative = 0;

        for (let m = 0; m < count; m++) {
          if (m === i || m === j || m === k) {
            continue;
          }

          const direction = subtract(points[m], a);
          const side = dot(normal, direction);

          if (side > epsilon) {
            positive++;
          } else if (side < -epsilon) {
            negative++;
          }

          if (positive > 0 && negative > 0) {
            break;
          }
        }

        if (positive > 0 && negative > 0) {
          continue;
        }

        edges.add(`${Math.min(i, j)}-${Math.max(i, j)}`);
        edges.add(`${Math.min(j, k)}-${Math.max(j, k)}`);
        edges.add(`${Math.min(i, k)}-${Math.max(i, k)}`);
      }
    }
  }

  return Array.from(edges).map((edge) => {
    const [start, end] = edge.split("-").map(Number);

    return [start, end];
  });
};

export const createConvexGeometry = (vertexCount?: number): Geometry => {
  const vertices = makeRandomPoints(vertexCount);

  return {
    vertices,
    edges: computeConvexHullEdges(vertices),
  };
};

// Native vector strokes provide the in-focus core; cached Gaussian
// textures supply only the defocused component. Both use the same depth
// coordinate and color palette, with a continuous crossfade.
export const blendRGB = (a: RGBColor, b: RGBColor, t: number): RGBColor => ({
  r: mix(a.r, b.r, t), g: mix(a.g, b.g, t), b: mix(a.b, b.b, t),
});

export type Quaternion = { x: number; y: number; z: number; w: number };
export const unit = (v: Point3D): Point3D => {
  const n = Math.hypot(v.x, v.y, v.z) || 1;
  return { x: v.x/n, y: v.y/n, z: v.z/n };
};
const normalizeQ = (q: Quaternion): Quaternion => {
  const n = Math.hypot(q.x,q.y,q.z,q.w) || 1;
  return {x:q.x/n,y:q.y/n,z:q.z/n,w:q.w/n};
};
export const multiplyQ = (a: Quaternion, b: Quaternion): Quaternion => normalizeQ({
  x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,
  y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,
  z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w,
  w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z,
});
export const axisAngle = (axis: Point3D, angle: number): Quaternion => {
  const s = Math.sin(angle/2), a = unit(axis);
  return {x:a.x*s,y:a.y*s,z:a.z*s,w:Math.cos(angle/2)};
};
export const rotateQ = (p: Point3D, q: Quaternion): Point3D => {
  const a = cross(q,p), b = cross(q,a);
  return {x:p.x+2*(q.w*a.x+b.x),y:p.y+2*(q.w*a.y+b.y),z:p.z+2*(q.w*a.z+b.z)};
};

/** An irregular triangular prism, triangulated along its length. */
export function createMeshStrip(columns: number, depth: number): Geometry {
  const vertices: Point3D[] = [];
  const edges: Geometry["edges"] = [];
  for (let column = 0; column < columns; column++) {
    const x = column / (columns - 1) - 0.5;
    const twist = random(-0.8, 0.8);
    for (let corner = 0; corner < 3; corner++) {
      const angle = corner * Math.PI * 2 / 3 + twist;
      vertices.push({
        x: x + random(-0.12, 0.12) / columns,
        y: Math.sin(angle) * depth * random(0.5, 1.5),
        z: Math.cos(angle) * depth * random(0.5, 1.5),
      });
      const index = column * 3 + corner;
      edges.push([index, column * 3 + (corner + 1) % 3]);
      if (column > 0) edges.push([index - 3, index], [index - 3, column * 3 + (corner + 1) % 3]);
    }
  }
  return { vertices, edges };
}
