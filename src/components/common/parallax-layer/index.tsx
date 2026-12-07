import { type ComponentPropsWithoutRef } from "react";
import styles from "./styles.module.scss";

interface ParallaxLayerProps extends ComponentPropsWithoutRef<"div"> {
  speed?: "slow" | "fast";
}

export const ParallaxLayer = ({
  children,
  className = "",
  speed = "slow",
  ...props
}: ParallaxLayerProps) => (
  <div
    {...props}
    aria-hidden="true"
    className={`${styles.layer} ${styles[speed]} ${className}`}
  >
    {children}
  </div>
);
