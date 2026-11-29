import { type CSSProperties } from "react";
import {
  InteractivePolyhedron,
  type InteractivePolyhedronProps,
} from "../../home/about-section/polyhedron";

interface PositionedPolyhedronProps extends InteractivePolyhedronProps {
  /** Position and dimensions relative to the nearest positioned container. */
  placement: Pick<CSSProperties, "top" | "left" | "right" | "bottom" | "width" | "height">;
}

/** Keep a decorative polyhedron anchored independently of random background geometry. */
export const PositionedPolyhedron = ({
  placement,
  className,
  style,
  ...props
}: PositionedPolyhedronProps) => (
  <div
    aria-hidden="true"
    className={className}
    style={{ position: "absolute", pointerEvents: "none", ...placement }}
  >
    <InteractivePolyhedron {...props} style={{ width: "100%", height: "100%", ...style }} />
  </div>
);
