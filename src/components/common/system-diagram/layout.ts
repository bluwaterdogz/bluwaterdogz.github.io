export interface Connection {
  from: string;
  to: string;
}

/** Rank the acyclic forward graph; feedback edges retain their external routes. */
export const getDiagramLayers = (ids: string[], edges: Connection[]): string[][] => {
  const outgoing = new Map(ids.map(id => [id, [] as string[]]));
  for (const edge of edges) {
    if (outgoing.has(edge.from) && outgoing.has(edge.to) && edge.from !== edge.to) outgoing.get(edge.from)!.push(edge.to);
  }
  const visited = new Set<string>(), active = new Set<string>();
  const forward = new Map(ids.map(id => [id, [] as string[]]));
  const order: string[] = [];
  const visit = (id: string) => {
    if (visited.has(id)) return;
    active.add(id);
    for (const next of outgoing.get(id)!) {
      if (active.has(next)) continue;
      forward.get(id)!.push(next);
      visit(next);
    }
    active.delete(id);
    visited.add(id);
    order.unshift(id);
  };
  ids.forEach(visit);
  const ranks = new Map(ids.map(id => [id, 0]));
  for (const id of order) for (const next of forward.get(id)!) ranks.set(next, Math.max(ranks.get(next)!, ranks.get(id)! + 1));
  const layers: string[][] = [];
  for (const id of ids) (layers[ranks.get(id)!] ??= []).push(id);
  return layers.filter(layer => layer.length);
};

export interface DiagramPosition { id: string; level: number; column: number }

/** Explicit slots win; omitted positions use the existing graph ranks. */
export const getDiagramPositions = (
  nodes: { id: string; level?: number; column?: number }[], edges: Connection[],
): DiagramPosition[] => {
  const automatic = new Map(getDiagramLayers(nodes.map(node => node.id), edges)
    .flatMap((layer, level) => layer.map(id => [id, level] as const)));
  const valid = (value?: number) => value !== undefined && Number.isInteger(value) && value >= 0;
  const positions = nodes.map(node => ({ id: node.id, level: valid(node.level) ? node.level! : automatic.get(node.id) ?? 0, column: valid(node.column) ? node.column! : -1 }));
  const occupied = new Set(positions.filter(node => node.column >= 0).map(node => `${node.level}:${node.column}`));
  for (const node of positions) {
    if (node.column >= 0) continue;
    node.column = 0;
    while (occupied.has(`${node.level}:${node.column}`)) node.column++;
    occupied.add(`${node.level}:${node.column}`);
  }
  return positions;
};

export interface DiagramBox { x: number; y: number; width: number; height: number }
interface Point { x: number; y: number }
const right = (box: DiagramBox) => box.x + box.width;
const bottom = (box: DiagramBox) => box.y + box.height;
const inside = (point: Point, box: DiagramBox) => point.x > box.x + 0.1 && point.x < right(box) - 0.1 && point.y > box.y + 0.1 && point.y < bottom(box) - 0.1;

export const segmentIntersectsBox = (a: Point, b: Point, box: DiagramBox) => a.x === b.x
  ? a.x > box.x + 0.1 && a.x < right(box) - 0.1 && Math.max(a.y, b.y) > box.y + 0.1 && Math.min(a.y, b.y) < bottom(box) - 0.1
  : a.y > box.y + 0.1 && a.y < bottom(box) - 0.1 && Math.max(a.x, b.x) > box.x + 0.1 && Math.min(a.x, b.x) < right(box) - 0.1;

/** Small rectilinear visibility grid; paths can cross domains, but never node/header interiors. */
const routeAround = (start: Point, end: Point, obstacles: DiagramBox[]): Point[] => {
  const xs = [...new Set([start.x, end.x, ...obstacles.flatMap(box => [box.x, right(box)])])].sort((a, b) => a - b);
  const ys = [...new Set([start.y, end.y, ...obstacles.flatMap(box => [box.y, bottom(box)])])].sort((a, b) => a - b);
  const points = ys.flatMap(y => xs.map(x => ({ x, y })));
  const source = points.findIndex(p => p.x === start.x && p.y === start.y);
  const target = points.findIndex(p => p.x === end.x && p.y === end.y);
  const cost = new Map([[source, 0]]), previous = new Map<number, number>();
  const open = new Set([source]);
  const visited = new Set<number>();
  const distance = (a: Point, b: Point) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  while (open.size) {
    let current = -1, best = Infinity;
    for (const index of open) {
      const score = cost.get(index)! + distance(points[index], end);
      if (score < best) { current = index; best = score; }
    }
    if (current === target) {
      const result = [points[current]];
      while (previous.has(current)) { current = previous.get(current)!; result.unshift(points[current]); }
      return result;
    }
    open.delete(current); visited.add(current);
    const column = current % xs.length, row = Math.floor(current / xs.length);
    const adjacent = [column > 0 ? current - 1 : -1, column < xs.length - 1 ? current + 1 : -1, row > 0 ? current - xs.length : -1, row < ys.length - 1 ? current + xs.length : -1];
    for (const next of adjacent) {
      if (next < 0 || visited.has(next) || obstacles.some(box => inside(points[next], box) || segmentIntersectsBox(points[current], points[next], box))) continue;
      const parent = previous.get(current);
      const turn = parent !== undefined && (points[parent].x === points[current].x) !== (points[current].x === points[next].x) ? 8 : 0;
      const candidate = cost.get(current)! + distance(points[current], points[next]) + turn;
      if (candidate >= (cost.get(next) ?? Infinity)) continue;
      cost.set(next, candidate); previous.set(next, current); open.add(next);
    }
  }
  return [];
};

export const getRoundedPath = (points: Point[], radius = 8) => {
  if (!points.length) return "";
  let path = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length - 1; i++) {
    const previous = points[i - 1], corner = points[i], next = points[i + 1];
    const before = Math.hypot(previous.x - corner.x, previous.y - corner.y);
    const after = Math.hypot(next.x - corner.x, next.y - corner.y);
    const bend = Math.min(radius, before / 2, after / 2);
    if (!bend) continue;
    const entry = { x: corner.x + (previous.x - corner.x) * bend / before, y: corner.y + (previous.y - corner.y) * bend / before };
    const exit = { x: corner.x + (next.x - corner.x) * bend / after, y: corner.y + (next.y - corner.y) * bend / after };
    path += ` L${entry.x},${entry.y} Q${corner.x},${corner.y} ${exit.x},${exit.y}`;
  }
  const end = points[points.length - 1];
  return `${path} L${end.x},${end.y}`;
};

export const getConnectionPath = (from: DiagramBox, to: DiagramBox, vertical: boolean, clearance = 8, obstacles: DiagramBox[] = [], laneOffset = 0) => {
  // Same-row/column connections use the nearest facing sides, including upward flow.
  const sameRow = Math.abs(from.y + from.height / 2 - to.y - to.height / 2) < Math.max(from.height, to.height) / 2;
  const sameColumn = Math.abs(from.x + from.width / 2 - to.x - to.width / 2) < Math.max(from.width, to.width) / 2;
  const axisVertical = sameRow ? false : sameColumn ? true : vertical;
  const forward = axisVertical ? to.y > from.y : to.x > from.x;
  type Side = "top" | "bottom" | "left" | "right";
  const sides: Side[] = ["top", "bottom", "left", "right"];
  const opposite: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };
  const preferred: Side = axisVertical ? (forward ? "bottom" : "top") : (forward ? "right" : "left");
  const port = (box: DiagramBox, side: Side) => {
    const point = side === "top" || side === "bottom"
      ? { x: box.x + box.width / 2 + laneOffset, y: side === "top" ? box.y : bottom(box) }
      : { x: side === "left" ? box.x : right(box), y: box.y + box.height / 2 + laneOffset };
    const outside = { x: point.x + (side === "left" ? -clearance : side === "right" ? clearance : 0), y: point.y + (side === "top" ? -clearance : side === "bottom" ? clearance : 0) };
    return { point, outside };
  };
  const expanded = obstacles.map(box => ({ x: box.x - clearance, y: box.y - clearance, width: box.width + clearance * 2, height: box.height + clearance * 2 }));
  const alternatives = sides.flatMap(a => sides.map(b => ({ a, b })))
    .sort((a, b) => Number(b.a === preferred) - Number(a.a === preferred) || Number(b.b === opposite[preferred]) - Number(a.b === opposite[preferred]));
  let a: Point = { x: 0, y: 0 }, b: Point = { x: 0, y: 0 }, routed: Point[] = [];
  for (const pair of alternatives) {
    const source = port(from, pair.a), target = port(to, pair.b);
    if (expanded.some(box => inside(source.outside, box) || inside(target.outside, box))) continue;
    const candidate = routeAround(source.outside, target.outside, expanded);
    if (!candidate.length) continue;
    a = source.point; b = target.point; routed = candidate;
    break;
  }
  if (!routed.length) return { path: "", x: 0, y: 0, external: true, points: [] as Point[] };
  const all = [a, ...routed, b];
  const points = all.filter((point, index) => index === 0 || index === all.length - 1 || !((all[index - 1].x === point.x && point.x === all[index + 1].x) || (all[index - 1].y === point.y && point.y === all[index + 1].y)));
  const segments = points.slice(1).map((point, index) => ({ a: points[index], b: point, length: Math.abs(point.x - points[index].x) + Math.abs(point.y - points[index].y) }));
  const longest = segments.sort((a, b) => b.length - a.length)[0];
  const x = (longest.a.x + longest.b.x) / 2, y = (longest.a.y + longest.b.y) / 2;
  const external = obstacles.some(box => x + 45 > box.x && x - 45 < right(box) && y + 15 > box.y && y - 15 < bottom(box));
  return { path: getRoundedPath(points, clearance), x, y, external, points };
};
