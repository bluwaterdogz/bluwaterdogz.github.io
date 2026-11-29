import {
  type ComponentPropsWithoutRef, type CSSProperties, type ElementType, type ReactNode,
} from "react";
import styles from "./styles.module.scss";

interface PillAppearance {
  className?: string;
  style?: import("react").CSSProperties;
  variant?: "default" | "rainbow";
  color?: CSSProperties["color"];
  selected?: boolean;
  children?: ReactNode;
}
export type PillProps<E extends ElementType = "span"> = PillAppearance & {
  as?: E;
} & Omit<ComponentPropsWithoutRef<E>, keyof PillAppearance | "as">;

export const Pill = <E extends ElementType = "span">({
  as, variant = "default", color, selected = false, children,
  className = "", style, ...props
}: PillProps<E>) => {
  const Component = as ?? "span";
  return (
    <Component
      {...props}
      {...(Component === "button" ? { type: props.type ?? "button", "aria-pressed": props.role === "option" ? undefined : selected } : {})}
      data-selected={selected || undefined}
      className={`${styles.pill} ${styles[variant]} ${className}`}
      style={{ ...style, ...(color ? { "--pill-color": color } : {}) } as CSSProperties}
    >{children}</Component>
  );
};

export const PillList = ({ className = "", ...props }: ComponentPropsWithoutRef<"ul">) => (
  <ul {...props} className={`${styles.list} ${className}`} />
);
