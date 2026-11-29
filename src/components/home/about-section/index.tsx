import { useTranslation } from "react-i18next";
import { ContentSection } from "@components/content-section";
import { linkedinProfileUrl } from "@service/consts";
import styles from "./styles.module.scss";
import { InteractivePolyhedron } from "@components/common/polyhedron/interactive-polyhedron";

export const AboutSection = () => {
  const { t } = useTranslation();

  return (
    <ContentSection
      id="about"
      sectionClassName={styles.aboutSection}
      contentClassName={styles.content}
    >
      <div className={styles.introduction}>
        <p className={styles.eyebrow}>{t("home.aboutEyebrow")}</p>

        <h2>{t("home.aboutTitle")}</h2>
        <p className={styles.lead}>{t("home.aboutLead")}</p>
        <p className={styles.text}>{t("home.about")}</p>
        <a
          className={styles.link}
          href={linkedinProfileUrl}
          rel="noreferrer"
          target="_blank"
        >
          {t("home.aboutLink")}

        </a>
      </div>
      <div className={styles.visual}>
        <InteractivePolyhedron
          initialSpinSpeed={0.3}
          inertia={true}
        />
      </div>
    </ContentSection>
  );
};
