export const canvasColors = {
  ink: { r: 16, g: 21, b: 34 },
  slate: { r: 85, g: 100, b: 122 },
  paper: { r: 247, g: 250, b: 251 },
  white: { r: 255, g: 255, b: 255 },
  violet: { r: 165, g: 138, b: 246 },
  cyan: { r: 115, g: 233, b: 245 },
  blue: { r: 66, g: 103, b: 188 },
  red: { r: 217, g: 88, b: 104 },
  green: { r: 54, g: 155, b: 134 },
  amber: { r: 214, g: 165, b: 75 },
} as const;

export const canvasRgba = (color: { r: number; g: number; b: number }, alpha = 1) =>
  `rgba(${color.r}, ${color.g}, ${color.b}, ${alpha})`;
