import { useEffect, useId, useRef, useState, type ReactNode, type RefObject, type KeyboardEvent } from "react";
import { useOutsideClick } from "@hooks/useOutsideClick";
import styles from "./styles.module.scss";

export interface DropdownTriggerProps {
  ref: RefObject<HTMLButtonElement | null>;
  "aria-expanded": boolean;
  "aria-controls": string;
  onClick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
}
interface DropdownProps {
  trigger: (props: DropdownTriggerProps) => ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
  panelClassName?: string;
}

/** Owns dismissal and focus; callers compose the trigger and panel contents. */
export const Dropdown = ({
  trigger, children, open, defaultOpen = false, onOpenChange,
  className = "", panelClassName = "",
}: DropdownProps) => {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = open ?? internalOpen;
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const setOpen = (value: boolean) => {
    if (open === undefined) setInternalOpen(value);
    onOpenChange?.(value);
  };
  useOutsideClick(root, () => setOpen(false));
  useEffect(() => {
    if (!isOpen) return;
    const escape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (open === undefined) setInternalOpen(false);
      onOpenChange?.(false);
      button.current?.focus();
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [isOpen, open, onOpenChange]);
  return (
    <div ref={root} data-dropdown className={`${styles.control} ${className}`}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}>
      {trigger({
        ref: button, "aria-expanded": isOpen, "aria-controls": id,
        onClick: () => setOpen(!isOpen),
        onKeyDown: event => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setOpen(true);
            const last = event.key === "ArrowUp";
            requestAnimationFrame(() => {
              const options = root.current?.querySelectorAll<HTMLElement>(
                '[role="option"]:not(:disabled), [role="menuitem"]:not(:disabled), input:not(:disabled), [data-dropdown-focus]:not(:disabled)',
              );
              const option = last ? options?.[options.length - 1] : options?.[0];
              option?.focus();
            });
          }
        },
      })}
      {isOpen && <div id={id} className={`${styles.panel} ${panelClassName}`}>{children}</div>}
    </div>
  );
};
