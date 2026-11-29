import { type ComponentPropsWithoutRef } from "react";
import { useControllableState } from "@hooks/useControllableState";
import styles from "./styles.module.scss";
import { useTranslation } from "react-i18next";

interface MenuIconProps extends ComponentPropsWithoutRef<"button"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (value: boolean) => void;
}

export const MenuIcon = (props: MenuIconProps) => {
  const { t } = useTranslation();
  const { open, onOpenChange, defaultOpen = false, className = "", onClick, ...buttonProps } = props;
  const [menuOpen, setMenuOpen] = useControllableState<boolean>({
    value: open,
    onValueChange: onOpenChange,
    defaultValue: defaultOpen,
  });
  return (
    <button
      {...buttonProps}
      aria-label={t(menuOpen ? "nav.closeMenu" : "nav.openMenu")}
      className={`${styles.icon} ${menuOpen ? styles.opened : ""} ${className}`}
      onClick={event => {
        onClick?.(event);
        if (!event.defaultPrevented) setMenuOpen(!menuOpen);
      }}
      type="button"
    >
      <svg width="100" height="100" viewBox="0 0 100 100">
        <path
          className={`${styles.line} ${styles.line1}`}
          stroke={"currentColor"}
          strokeLinecap="round"
          d="M 20,29.000046 H 80.000231 C 80.000231,29.000046 94.498839,28.817352 94.532987,66.711331 94.543142,77.980673 90.966081,81.670246 85.259173,81.668997 79.552261,81.667751 75.000211,74.999942 75.000211,74.999942 L 25.000021,25.000058"
        />
        <path
          stroke={"currentColor"}
          strokeLinecap="round"
          className={`${styles.line} ${styles.line2}`}
          d="M 20,50 H 80"
        />
        <path
          stroke={"currentColor"}
          strokeLinecap="round"
          className={`${styles.line} ${styles.line3}`}
          d="M 20,70.999954 H 80.000231 C 80.000231,70.999954 94.498839,71.182648 94.532987,33.288669 94.543142,22.019327 90.966081,18.329754 85.259173,18.331003 79.552261,18.332249 75.000211,25.000058 75.000211,25.000058 L 25.000021,74.999942"
        />
      </svg>
    </button>
  );
};
