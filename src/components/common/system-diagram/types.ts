import type { ReactNode } from "react";
import type { Connection } from "./layout";

export interface DiagramItem { id: string; content: ReactNode }
export interface DiagramNode {
  id: string;
  label: ReactNode;
  detail?: ReactNode;
  /** Retained for compatibility; diagram nodes intentionally render without icons. */
  icon?: ReactNode;
  color?: "teal" | "blue" | "purple";
  items?: DiagramItem[];
  legend?: ReactNode;
  level?: number;
  column?: number;
}
export interface DiagramEdge extends Connection {
  id?: string;
  label?: ReactNode;
  variant?: "solid" | "dashed";
  direction?: "forward" | "bidirectional" | "none";
}
export interface DiagramGroup { id: string; nodes: string[]; label?: ReactNode; items?: DiagramItem[] }
export interface SystemDiagramProps {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups?: DiagramGroup[];
  direction?: "horizontal" | "vertical";
  showLegend?: boolean;
  className?: string;
  ariaLabel?: string;
}
