import { canvasColors } from "@styles/canvas-colors";
import { type MeshBackgroundProps } from "./mesh-background";

export const PAGE_CLUSTERS = [
  { x: 0.15, y: 0.16 }, { x: 0.79, y: 0.23 }, { x: 0.55, y: 0.62 },
] as const;

export const individualGlowColors = [
  canvasColors.cyan, canvasColors.cyan, canvasColors.violet,
  canvasColors.violet, canvasColors.violet,
] as const;

export const mutedBackgroundPreset = {
  showLattice: false, speed: 0.06, ambientGlow: 0.04, clusters: PAGE_CLUSTERS,
} satisfies Partial<MeshBackgroundProps>;

export const pageEndingPreset = {
  speed: 0.045, density: 6, stripDepth: 0.196, stripPosition: 0.83,
  vertexGlow: 0.65, edgeGlow: 0.26, depthContrast: 2.9,
} satisfies Partial<MeshBackgroundProps>;
