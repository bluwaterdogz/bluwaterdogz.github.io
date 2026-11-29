import { Button } from "@components/common/button";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useThemeStore } from "@stores/ThemeStore";
import { githubProfileUrl, linkedinProfileUrl } from "@service/consts";
import styles from "./styles.module.scss";

export const Footer = () => {
  const { t } = useTranslation();
  const { theme, toggleTheme } = useThemeStore();
  const year = useMemo(() => {
    return new Date().getFullYear();
  }, []);

  return (
    <footer className={styles.footer}>
      <div className={styles.footerContent}>
        <div className={styles.linkList}>
          <div className={styles.footerLink}>
            <a href={githubProfileUrl} rel="noreferrer" target="_blank">
              <i className="devicon-github-original"></i> Github
            </a>
          </div>
          <div className={styles.footerLink}>
            <a
              href={linkedinProfileUrl}
              target={"_blank"}
            >
              <i className="devicon-linkedin-plain"></i> LinkedIn
            </a>
          </div>
          <div className={styles.footerLink}>
            <a href="mailto:bveedy@gmail.com">
              <i className="fa fa-envelope"></i> bveedy@gmail.com
            </a>
          </div>
        </div>
        <Button className={styles.themeToggle} onClick={toggleTheme} type="button">
          <i
            className={`fa ${theme === "light" ? "fa-moon-o" : "fa-sun-o"}`}
            aria-hidden="true"
          />
          {t(`theme.${theme === "light" ? "dark" : "light"}`)}
        </Button>
        <div className={styles.trademark}>© {year}</div>
      </div>
    </footer>
  );
};
