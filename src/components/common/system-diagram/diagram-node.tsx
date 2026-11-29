import { Card } from "@components/common/card";
import { DiagramPills } from "./diagram-pills";
import type { DiagramNode as DiagramNodeData } from "./types";
import styles from "./styles.module.scss";

export const DiagramNodeCard = ({ node }: { node: DiagramNodeData }) => (
  <Card as="div" data-diagram-node={node.id} className={styles.node} variant="colored" tone={node.color}>
    <h3 className={styles.nodeTitle}>{node.label}</h3>
    {node.detail && <p className={styles.nodeDetail}>{node.detail}</p>}
    <DiagramPills items={node.items} />
  </Card>
);
