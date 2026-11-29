import { Children, type ReactNode, useState, type CSSProperties } from "react";
import styles from "./styles.module.scss";

interface TimelineProps {
  items: { id: string; label: ReactNode }[];
  children: ReactNode | ((index: number) => ReactNode);
}

export const Timeline = ({ items, children }: TimelineProps) => {
  const [selected, setSelected] = useState(0);
  const index = Math.min(selected, Math.max(0, items.length - 1));
  if (!items.length) return null;
  return (
    <div className={styles.layout}>
      <ol className={styles.rail} style={{ "--timeline-count": items.length } as CSSProperties}>
        {items.map((item, i) => (
          <li key={item.id}>
            <button type="button" aria-pressed={i === index} onClick={() => setSelected(i)}>
              {item.label}
            </button>
          </li>
        ))}
      </ol>
      <div className={styles.detail} aria-live="polite">
        {typeof children === "function" ? children(index) : Children.toArray(children)[index]}
      </div>
    </div>
  );
};
