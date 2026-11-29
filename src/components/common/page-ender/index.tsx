import { pageEndingPreset } from "@components/common/polyhedron/presets";
import { MeshBackground } from "@components/common/polyhedron/mesh-background";
import styles from "./styles.module.scss";

interface PageEnderProps {
  fill?: boolean;
}

export const PageEnder = ({ fill = false }: PageEnderProps) => (
  <div className={`${styles.layer} ${fill ? styles.fill : ""}`} aria-hidden="true">
    <MeshBackground {...pageEndingPreset} className={styles.mesh} />
  </div>
);
