import { MeshBackground } from "../polyhedron/mesh-background";
import { ReactNode } from "react";
import styles from "./styles.module.scss";

interface PageShellProps {
  children: ReactNode;
  animatedBackground?: boolean;
  className?: string;
  contentClassName?: string;
}

export const PageShell = ({
  children,
  animatedBackground = false,
  className = "",
  contentClassName = "",
}: PageShellProps) => (
  <main className={`${styles.page} ${animatedBackground ? styles.animated : ""} ${className}`}>
    {animatedBackground && <div className={styles.backgroundClip}><MeshBackground className={styles.mesh} showLattice={false} speed={0.06} /></div>}
    <div className={`${styles.container} ${contentClassName}`}>{children}</div>
  </main>
);
