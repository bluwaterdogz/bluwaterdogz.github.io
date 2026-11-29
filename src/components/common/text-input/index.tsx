import { type ComponentPropsWithoutRef, type ReactNode } from "react";
import styles from "./styles.module.scss";

interface TextInputProps extends ComponentPropsWithoutRef<"input"> {
  leading?: ReactNode;
  wrapperClassName?: string;
}

/** The caller supplies a visible label or aria-label using native input props. */
export const TextInput = ({
  leading, wrapperClassName = "", className = "", ...props
}: TextInputProps) => (
  <div className={`${styles.control} ${wrapperClassName}`}>
    {leading}
    <input {...props} className={`${styles.input} ${className}`} />
  </div>
);
