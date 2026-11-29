import styles from "./styles.module.scss";
import { HTMLProps, useRef } from "react";
import { navItems } from "@components/nav/consts";
import { useOutsideClick } from "@hooks/useOutsideClick";
import { NavList } from "@components/nav/nav-list";
import { Lang } from "@components/lang";
import { useNavStore } from "@stores/NavStore";
import { NavMenuIcon } from "@components/nav/nav-menu-icon";

interface MobileNavProps extends HTMLProps<HTMLDivElement> {
  open?: boolean;
  setOpen?: (value: boolean) => void;
}

export const MobileNav = (props: MobileNavProps) => {
  const { className } = props;
  const ref = useRef(null);
  const { navOpen, setNavOpen } = useNavStore();

  useOutsideClick(ref, () => {
    setNavOpen(false);
  });

  return (
    <div className={`${className}`}>
      <div
        className={`${styles.mobileNav} ${navOpen ? styles.open : ""}`}
        ref={ref}
      >
        <div className={styles.iconContainer}>
          <NavMenuIcon className={styles.navButton} />
        </div>
        <NavList navItems={navItems} />
        <Lang
          className={styles.languageDropdown}
          dark={true}
          alignRight={true}
        />
      </div>
    </div>
  );
};
