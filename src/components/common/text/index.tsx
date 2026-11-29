import { type ComponentPropsWithoutRef, type ElementType, type ReactNode, type CSSProperties } from "react";
import styles from "./styles.module.scss";

interface TextAppearance {
  variant?: "display" | "title" | "heading" | "sectionHeading" | "subheading" | "lead" | "body" | "small" | "label";
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
export type TextProps<E extends ElementType = "p"> = TextAppearance & { as?: E } &
  Omit<ComponentPropsWithoutRef<E>, keyof TextAppearance | "as">;

export const Text = <E extends ElementType = "p">({
  as, variant = "body", className = "", ...props
}: TextProps<E>) => {
  const Component = as ?? "p";
  return <Component {...props} className={`${styles[variant]} ${className}`} />;
};
