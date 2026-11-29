import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { DiagramNodeCard } from "./diagram-node";
import { DiagramDomain } from "./diagram-domain";
import { getConnectionPath, getDiagramPositions, type DiagramBox } from "./layout";
import type { SystemDiagramProps } from "./types";
import styles from "./styles.module.scss";
export type { DiagramNode, DiagramEdge, DiagramGroup, SystemDiagramProps } from "./types";

interface Measurement {
  width: number;
  height: number;
  vertical: boolean;
  boxes: Record<string, DiagramBox>;
  headers: Record<string, DiagramBox>;
  headerContents: DiagramBox[];
}

/** HTML grid cells own text sizing; measured SVG paths avoid cards and domain headers. */
export const SystemDiagram = ({
  nodes, edges, groups = [], direction = "vertical", showLegend = false, className = "", ariaLabel,
}: SystemDiagramProps) => {
  const root = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  const [measurement, setMeasurement] = useState<Measurement>();
  const positions = useMemo(() => getDiagramPositions(nodes, edges), [nodes, edges]);
  const explicit = nodes.some(node => node.level !== undefined || node.column !== undefined);
  const levels = Math.max(1, ...positions.map(node => node.level + 1));
  const columns = Math.max(1, ...positions.map(node => node.column + 1));
  const vertical = measurement?.vertical ?? direction === "vertical";
  const rows = vertical ? levels : columns, tracks = vertical ? columns : levels;
  const positionById = new Map(positions.map(position => [position.id, position]));
  const rowFor = (id: string) => { const p = positionById.get(id); return p ? (vertical ? p.level : p.column) : 0; };
  const headerSpace = new Map<number, number>();
  for (const group of groups) {
    const members = group.nodes.filter(id => positionById.has(id));
    if (!members.length) continue;
    const row = Math.min(...members.map(rowFor));
    headerSpace.set(row, Math.max(headerSpace.get(row) ?? 0, (measurement?.headers[group.id]?.height ?? 0) + 24));
  }

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    let frame = 0;
    const measure = () => {
      const bounds = element.getBoundingClientRect();
      const read = (selector: string, attribute: string) => Object.fromEntries(
        [...element.querySelectorAll<HTMLElement>(selector)].map(node => {
          const rect = node.getBoundingClientRect();
          return [node.getAttribute(attribute)!, { x: rect.left - bounds.left, y: rect.top - bounds.top, width: rect.width, height: rect.height }];
        }),
      );
      const next = { width: bounds.width, height: bounds.height,
        vertical: getComputedStyle(element).getPropertyValue("--diagram-vertical").trim() === "1",
        boxes: read("[data-diagram-node]", "data-diagram-node"), headers: read("[data-diagram-group-header]", "data-diagram-group-header"),
        headerContents: [...element.querySelectorAll<HTMLElement>("[data-diagram-group-header] > *")].map(node => {
          const r = node.getBoundingClientRect(); return { x: r.left - bounds.left, y: r.top - bounds.top, width: r.width, height: r.height };
        }),
      };
      setMeasurement(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    observer.observe(element);
    element.querySelectorAll("[data-diagram-node], [data-diagram-group-header]").forEach(node => observer.observe(node));
    measure();
    window.addEventListener("resize", schedule);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); window.removeEventListener("resize", schedule); };
  }, [nodes, groups, direction]);

  const connections = useMemo(() => measurement ? edges.flatMap((edge, index) => {
    const from = measurement.boxes[edge.from], to = measurement.boxes[edge.to];
    if (!from || !to) return [];
    const obstacles = [...Object.values(measurement.boxes), ...measurement.headerContents];
    const route = (offset = 0) => getConnectionPath(from, to, measurement.vertical, 8, obstacles, offset);
    const center = route();
    return [{ edge, index, ...center, lanes: edge.direction === "bidirectional"
      ? [{ ...route(-4), reverse: false }, { ...route(4), reverse: true }]
      : [{ ...center, reverse: false }] }];
  }) : [], [measurement, edges]);

  const groupBounds = (id: string, members: string[]): CSSProperties => {
    const boxes = members.flatMap(id => measurement?.boxes[id] ? [measurement.boxes[id]] : []);
    if (!boxes.length) return { visibility: "hidden", width: "100%" };
    const x = Math.min(...boxes.map(box => box.x)) - 12;
    const y = Math.min(...boxes.map(box => box.y)) - (measurement?.headers[id]?.height ?? 0) - 24;
    return { left: x, top: y, width: Math.max(...boxes.map(box => box.x + box.width)) - x + 12, height: Math.max(...boxes.map(box => box.y + box.height)) - y + 12 };
  };
  return (
    <div className={`${styles.diagram} ${className}`}>
      <div className={styles.viewport} tabIndex={0} role="region" aria-label={ariaLabel}>
        <div ref={root} className={`${styles.canvas} ${direction === "horizontal" ? styles.horizontal : ""}`}
          style={{ "--diagram-columns": tracks, "--diagram-rows": rows } as CSSProperties}>
          {groups.filter(group => group.nodes.some(id => positionById.has(id))).map(group => <DiagramDomain key={group.id} group={group} style={groupBounds(group.id, group.nodes)} />)}
          {measurement && <svg className={styles.connections} width={measurement.width} height={measurement.height} aria-hidden="true">
            <defs>
              <linearGradient id={`${uid}-gradient`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={measurement.width} y2={measurement.height}><stop className={styles.tealStop} /><stop offset="50%" className={styles.blueStop} /><stop offset="100%" className={styles.purpleStop} /></linearGradient>
              <marker id={`${uid}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M1 1 L8 5 L1 9" className={styles.arrow} /></marker>
            </defs>
            {connections.flatMap(({ edge, index, lanes }) => lanes.filter(lane => lane.path).map((lane, laneIndex) => <path key={`${edge.id ?? index}-${laneIndex}`} data-diagram-edge className={styles.edge}
              d={lane.path} stroke={`url(#${uid}-gradient)`} strokeDasharray={edge.variant === "dashed" ? "6 5" : undefined}
              markerEnd={!lane.reverse && edge.direction !== "none" ? `url(#${uid}-arrow)` : undefined}
              markerStart={lane.reverse ? `url(#${uid}-arrow)` : undefined} />))}
          </svg>}
          <div className={styles.grid}>
            {nodes.map(node => {
              const position = positionById.get(node.id)!;
              const row = rowFor(node.id), column = vertical ? position.column : position.level;
              return <div key={node.id} className={styles.cell} data-diagram-level={position.level} data-diagram-column={position.column}
                style={{ gridRow: row + 1, gridColumn: !explicit && vertical && positions.filter(p => (vertical ? p.level : p.column) === row).length === 1 ? "1 / -1" : column + 1, paddingTop: headerSpace.get(row) ?? 0 }}>
                <DiagramNodeCard node={node} />
              </div>;
            })}
          </div>
          {connections.map(({ edge, index, x, y, external }) => edge.label && <span key={edge.id ?? index} className={`${styles.edgeLabel} ${external ? styles.externalLabel : ""}`} style={{ left: x, top: y }}>{edge.label}</span>)}
        </div>
      </div>
      {showLegend && nodes.some(node => node.legend) && <aside className={styles.legend}>
        {nodes.filter(node => node.legend).map(node => <div key={node.id}><strong>{node.label}</strong><p>{node.legend}</p></div>)}
      </aside>}
    </div>
  );
};
