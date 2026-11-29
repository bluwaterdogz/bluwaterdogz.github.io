import { type ComponentPropsWithoutRef } from "react";
import styles from "./styles.module.scss";

interface ContainerProps extends ComponentPropsWithoutRef<"div"> {
  width?: "wide" | "standard" | "prose";
}

export const Container = ({ width = "wide", className = "", ...props }: ContainerProps) => (
  <div {...props} className={`${styles.container} ${styles[width]} ${className}`} />
);
