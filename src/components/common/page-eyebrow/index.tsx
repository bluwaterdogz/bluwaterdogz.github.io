import { type ComponentPropsWithoutRef, ReactNode } from "react";
import styles from "./styles.module.scss";

interface PageEyebrowProps extends ComponentPropsWithoutRef<"p"> {
  children: ReactNode;
  className?: string;
}

export const PageEyebrow = ({
  children,
  className = "",
  ...props
}: PageEyebrowProps) => (
  <p {...props} className={`${styles.pageEyebrow} ${className}`}>{children}</p>
);
