import { type ComponentPropsWithoutRef, type ElementType, type ReactNode, type MouseEvent } from "react";
import styles from "./styles.module.scss";

interface ButtonAppearance {
  className?: string;
  style?: import("react").CSSProperties;
  variant?: "gradient" | "transparent" | "directional";
  size?: "default" | "compact" | "icon";
  children?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
}

export type ButtonProps<E extends ElementType = "button"> = ButtonAppearance & {
  as?: E;
} & Omit<ComponentPropsWithoutRef<E>, keyof ButtonAppearance | "as">;

export const Button = <E extends ElementType = "button">({
  as, variant = "transparent", size = "default", children, className = "",
  loading = false, disabled = false, onClick, ...props
}: ButtonProps<E>) => {
  const Component = as ?? "button";
  const inactive = disabled || loading;
  return (
    <Component
      {...props}
      {...(Component === "button" ? { type: props.type ?? "button", disabled: inactive } : {})}
      aria-disabled={inactive || undefined}
      aria-busy={loading || undefined}
      tabIndex={inactive ? -1 : props.tabIndex}
      className={`${styles.button} ${styles[variant]} ${styles[size] ?? ""} ${className}`}
      onClick={(event: MouseEvent<HTMLElement>) => {
        if (inactive) {
          event.preventDefault();
          event.stopPropagation();
        }
        else onClick?.(event);
      }}
    >
      {children}
    </Component>
  );
};
