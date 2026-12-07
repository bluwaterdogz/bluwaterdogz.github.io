import { MeshBackground } from "@components/common/polyhedron/mesh-background";
import { mutedBackgroundPreset } from "@components/common/polyhedron/presets";
import { ParallaxLayer } from "@components/common/parallax-layer";
import styles from "./styles.module.scss";

interface PageBackgroundProps {
  className?: string;
}
export const PageBackground = ({ className = "" }: PageBackgroundProps) => (
  <div className={`${styles.clip} ${className}`} aria-hidden="true">
    <ParallaxLayer className={styles.parallax}>
      <MeshBackground {...mutedBackgroundPreset} className={styles.mesh} />
    </ParallaxLayer>
  </div>
);
