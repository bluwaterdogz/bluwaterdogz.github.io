import { PageBackground } from "@components/common/page-background";
import { useTranslation } from "react-i18next";
import { SkillTimeline } from "@components/skills/skill-timeline";
import { skillGroupings } from "@service/skill/data";
import { linkedinProfileUrl } from "@service/consts";
import { Statement } from "@components/common/statement";
import { PageHeading } from "@components/common/page-heading";
import { PageShell } from "@components/common/page-shell";
import { InterestList } from "./interest-list";
import { ProcessTimeline } from "./process-timeline";
import styles from "./styles.module.scss";

const allSkillGroups = skillGroupings;

export const AboutPage = () => {
  const { t } = useTranslation();

  return (
    <PageShell
      background={<PageBackground />}
      className={styles.aboutPage}
      contentClassName={styles.pageContainer}
    >
        <section className={styles.introduction}>
          <PageHeading
            className={styles.copy}
            contentClassName={styles.headingContent}
            eyebrow={t("about.eyebrow")}
            title={t("about.title")}
          >
            <p className={styles.role}>{t("about.role")}</p>
            <p>{t("about.section1")}</p>
            <p>{t("about.section2")}</p>
            {/* <p className={styles.location}>
              <i className="fa fa-map-marker" aria-hidden="true" />
              {t("about.location")}
            </p> */}
            <a
              className={styles.link}
              href={linkedinProfileUrl}
              rel="noreferrer"
              target="_blank"
            >
              {t("about.cta")}
            </a>
          </PageHeading>
          <div className={styles.portrait}>
          <picture>
            <source  type="image/webp" className={styles.portrait} srcSet={"/images/about/prof3.webp"} />
            <img src={"/images/about/prof3.png"} alt={t("about.portraitAlt")}/>
          </picture>
          </div>
        </section>

        <section className={styles.process}>
          <div className={styles.processIntroduction}>
            <p className={styles.eyebrow}>{t("about.process.eyebrow")}</p>
            <h2>{t("about.process.title")}</h2>
            <p>{t("about.process.description")}</p>
            <Statement as="blockquote" className={styles.processNote}>{t("about.process.generativeTitle")}</Statement>
            <p>{t("about.process.generativeDescription")}</p>
          </div>
          <ProcessTimeline className={styles.processTimeline} />
        </section>

        <section className={styles.interests}>
          <p className={styles.eyebrow}>{t("about.outsideCode")}</p>
          <InterestList />
        </section>

        <section className={styles.buildWith}>
          <p className={styles.eyebrow}>{t("about.buildWith")}</p>
          <SkillTimeline groups={allSkillGroups} />
        </section>

        <Statement as="blockquote" variant="section" className={styles.quote}>
          {t("about.quote")}
        </Statement>
    </PageShell>
  );
};
