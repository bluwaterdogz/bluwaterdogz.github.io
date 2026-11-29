import { Pill, PillList } from "@components/common/pill";
import type { DiagramItem } from "./types";
import styles from "./styles.module.scss";

export const DiagramPills = ({ items }: { items?: DiagramItem[] }) => items?.length ? (
  <PillList className={styles.items}>{items.map(item => <li key={item.id}><Pill>{item.content}</Pill></li>)}</PillList>
) : null;
