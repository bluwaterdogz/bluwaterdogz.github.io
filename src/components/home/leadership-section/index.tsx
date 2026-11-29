import { useTranslation } from "react-i18next";
import { ContentSection } from "../../content-section";
import { Statement } from "../../common/statement";
import { linkedinProfileUrl } from "../../../service/consts";
import styles from "./styles.module.scss";
import { MeshBackground } from "../../common/polyhedron/mesh-background";
import { PolyhedronCardList } from "../../common/polyhedron-card-list";

export const LeadershipSection = () => {
  const { t } = useTranslation();
  const practices = ["crossFunctional", "async", "delivery", "systems"];

  return (
    <ContentSection
      id="leadership"
      sectionClassName={styles.leadershipSection}
      contentClassName={styles.content}
    >
      <div className={styles.meshLayer} aria-hidden="true">
        <MeshBackground className={styles.mesh} speed={0.03} density={6} stripDepth={0.196} stripPosition={0.83} vertexGlow={0.65} edgeGlow={0.26} depthContrast={2.9} />
      </div>
      <div className={styles.introduction}>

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
        <PolyhedronCardList items={practices.map(key => ({
          id: key,
          title: t(`home.leadership.practices.${key}.title`),
          description: t(`home.leadership.practices.${key}.description`),
        }))} />
      </div>
    </ContentSection>
  );
};
