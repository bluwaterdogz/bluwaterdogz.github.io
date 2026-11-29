import type { CSSProperties } from "react";
import { DiagramPills } from "./diagram-pills";
import type { DiagramGroup } from "./types";
import styles from "./styles.module.scss";

export const DiagramDomain = ({ group, style }: { group: DiagramGroup; style?: CSSProperties }) => (
  <div className={styles.group} data-diagram-group={group.id} style={style}>
    <div className={styles.groupHeader} data-diagram-group-header={group.id}>
      {group.label && <h4>{group.label}</h4>}
      <DiagramPills items={group.items} />
    </div>
  </div>
);
