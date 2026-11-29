import { useTranslation } from "react-i18next";
import { ProjectStorySection } from "@service/project/types";
import { getSectionKey } from "./section-key";
import styles from "./styles.module.scss";

type CopySectionData = Extract<
  ProjectStorySection,
  { type: "challenge" | "text" }
>;

interface CopySectionProps {
  projectId: string;
  section: CopySectionData;
}

export const CopySection = ({ projectId, section }: CopySectionProps) => {
  const { t } = useTranslation();
  const sectionKey = getSectionKey(projectId, section.id);

  return (
    <section className={`${styles.copySection} ${styles[section.type]}`}>
      <h2>{t(`${sectionKey}.title`)}</h2>
      <p>{t(`${sectionKey}.content`)}</p>
      {section.type === "text" && section.subsections?.map(id => (
        <div key={id} className={styles.copySubsection}>
          <h3>{t(`${getSectionKey(projectId, id)}.title`)}</h3>
          <p>{t(`${getSectionKey(projectId, id)}.content`)}</p>
        </div>
      ))}
    </section>
  );
};
