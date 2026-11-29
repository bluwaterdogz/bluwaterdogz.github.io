import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Container } from "@components/common/container";
import styles from "./styles.module.scss";

interface PageShellProps extends ComponentPropsWithoutRef<"main"> {
  background?: ReactNode;
  header?: ReactNode;
  ending?: ReactNode;
  contentWidth?: "wide" | "standard" | "prose";
  contentClassName?: string;
}

/** Decorative slots are independent of portfolio data or animation presets. */
export const PageShell = ({
  children, background, header, ending, contentWidth = "wide",
  className = "", contentClassName = "", ...props
}: PageShellProps) => (
  <main {...props} className={`${styles.page} ${background ? styles.animated : ""} ${ending ? styles.hasEnder : ""} ${className}`}>
    {background}
    {ending}
    <Container width={contentWidth} className={contentClassName}>
      {header}
      {children}
    </Container>
  </main>
);
