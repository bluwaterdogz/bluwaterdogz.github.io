import { Children, type ReactNode, useState, type CSSProperties, useId } from "react";
import { Pill } from "@components/common/pill";
import styles from "./styles.module.scss";

export interface TimelineItem {
  id: string;
  label: ReactNode;
}

interface TimelineProps {
  items: TimelineItem[];
  children: ReactNode | ((index: number, item: TimelineItem) => ReactNode);
  selectedId?: string;
  defaultSelectedId?: string;
  onSelectedIdChange?: (id: string) => void;
  className?: string;
}

/** Selection follows stable IDs when items reorder or disappear. */
export const Timeline = ({
  items, children, selectedId, defaultSelectedId, onSelectedIdChange, className = "",
}: TimelineProps) => {
  const [internalId, setInternalId] = useState(defaultSelectedId);
  const panelId = useId();
  const requestedId = selectedId ?? internalId;
  const requestedIndex = items.findIndex(item => item.id === requestedId);
  const index = requestedIndex < 0 ? 0 : requestedIndex;
  if (!items.length) return null;

  const select = (id: string) => {
    if (selectedId === undefined) setInternalId(id);
    onSelectedIdChange?.(id);
  };

  return (
    <div className={`${styles.layout} ${className}`}>
      <ol className={styles.rail} style={{ "--timeline-count": items.length } as CSSProperties}>
        {items.map((item, i) => (
          <li key={item.id}>
            <Pill as="button" variant="rainbow" selected={i === index}
              aria-controls={panelId} onClick={() => select(item.id)}
              onKeyDown={event => {
                let next = i;
                if (event.key === "ArrowDown" || event.key === "ArrowRight") next = (i + 1) % items.length;
                else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = (i + items.length - 1) % items.length;
                else if (event.key === "Home") next = 0;
                else if (event.key === "End") next = items.length - 1;
                else return;
                event.preventDefault();
                select(items[next].id);
                const buttons = event.currentTarget.closest("ol")?.querySelectorAll("button");
                buttons?.[next]?.focus();
              }}>
              {item.label}
            </Pill>
          </li>
        ))}
      </ol>
      <div id={panelId} className={styles.detail} aria-live="polite">
        {typeof children === "function" ? children(index, items[index]) : Children.toArray(children)[index]}
      </div>
    </div>
  );
};
