import { Fragment, type ComponentPropsWithoutRef, type ElementType, type ReactNode, type Key } from "react";
import styles from "./styles.module.scss";

interface CardAppearance {
  className?: string;
  style?: import("react").CSSProperties;
  variant?: "project" | "feature" | "colored";
  tone?: "teal" | "blue" | "purple";
  artwork?: ReactNode;
  children?: ReactNode;
  artworkClassName?: string;
  contentClassName?: string;
}
export type CardProps<E extends ElementType = "article"> = CardAppearance & { as?: E } &
  Omit<ComponentPropsWithoutRef<E>, keyof CardAppearance | "as">;

export const Card = <E extends ElementType = "article">({
  as, variant = "feature", tone = "teal", artwork, children, className = "",
  artworkClassName = "", contentClassName = "", ...props
}: CardProps<E>) => {
  const Component = as ?? "article";
  return (
    <Component {...props} className={`${styles.card} ${styles[variant]} ${variant === "colored" ? styles[tone] : ""} ${className}`}>
      {artwork != null && <div className={`${styles.artwork} ${artworkClassName}`}>{artwork}</div>}
      <div className={`${styles.content} ${contentClassName}`}>{children}</div>
    </Component>
  );
};

interface CardListProps<T> extends Omit<ComponentPropsWithoutRef<"div">, "children"> {
  items: readonly T[];
  getKey: (item: T) => Key;
  renderItem: (item: T, index: number) => ReactNode;
  spacing?: "default" | "compact";
}

export const CardList = <T,>({
  items, getKey, renderItem, spacing = "default", className = "", ...props
}: CardListProps<T>) => (
  <div {...props} className={`${styles.list} ${spacing === "compact" ? styles.compact : ""} ${className}`}>
    {items.map((item, index) => <Fragment key={getKey(item)}>{renderItem(item, index)}</Fragment>)}
  </div>
);
