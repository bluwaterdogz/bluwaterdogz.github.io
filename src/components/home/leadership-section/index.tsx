import { useTranslation } from "react-i18next";
import { ContentSection } from "@components/content-section";
import { Statement } from "@components/common/statement";
import { linkedinProfileUrl } from "@service/consts";
import styles from "./styles.module.scss";
import { PageEnder } from "@components/common/page-ender";
import { PolyhedronCardList } from "@components/common/polyhedron-card-list";

export const LeadershipSection = () => {
  const { t } = useTranslation();
  const practices = ["crossFunctional", "async", "delivery", "systems"];

  return (
    <ContentSection
      id="leadership"
      sectionClassName={styles.leadershipSection}
      contentClassName={styles.content}
    >
      <PageEnder fill />
      <div className={styles.introduction}>
        <p className={styles.eyebrow}>{t("home.leadership.eyebrow")}</p>

        <h2>{t("home.leadership.title")}</h2>
        <p className={styles.lead}>{t("home.leadership.copy1")}</p>
        <p className={styles.text}>{t("home.leadership.copy2")}</p>
        <p className={styles.text}>{t("home.leadership.copy3")}</p>
        <a
          className={styles.link}
          href={linkedinProfileUrl}
          rel="noreferrer"
          target="_blank"
        >
          {t("home.leadership.link")}

        </a>
      </div>
      <div className={styles.approach}>
        <Statement className={styles.statement}>
          {t("home.leadership.approachStatement")}
        </Statement>
        <PolyhedronCardList compact items={practices.map(key => ({
          id: key,
          title: t(`home.leadership.practices.${key}.title`),
          description: t(`home.leadership.practices.${key}.description`),
        }))} />
      </div>
    </ContentSection>
  );
};
