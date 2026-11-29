import { type HTMLAttributes, ReactNode } from "react";
import styles from "./styles.module.scss";

interface StatementProps extends HTMLAttributes<HTMLElement> {
  as?: "blockquote" | "p";
  variant?: "content" | "section";
  children: ReactNode;
  className?: string;
}

export const Statement = ({
  as: Element = "p",
  children,
  variant = "content",
  className = "",
  ...props
}: StatementProps) => (
  <Element {...props} className={`${styles.statement} ${variant === "section" ? styles.section : ""} ${className}`}>{children}</Element>
);
