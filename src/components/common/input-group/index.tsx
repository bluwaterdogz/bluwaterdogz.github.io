import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import styles from "./styles.module.scss";

interface InputGroupProps extends ComponentPropsWithoutRef<"div"> {
  children: ReactNode;
  label: ReactNode;
  htmlFor?: string;
}

export const InputGroup = ({ children, className = "", label, htmlFor, ...props }: InputGroupProps) => (
  <div {...props} className={`${styles.inputGroup} ${className}`}>
    {htmlFor ? <label className={styles.label} htmlFor={htmlFor}>{label}</label> :
      <span className={styles.label}>{label}</span>}
    {children}
  </div>
);
