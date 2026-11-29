import { Timeline } from "../../common/timeline";
import { useTranslation } from "react-i18next";
import { ProjectStorySection } from "../../../service/project/types";
import { getSectionKey } from "./section-key";
import styles from "./styles.module.scss";

type TimelineSection = Extract<ProjectStorySection, { type: "timeline" }>;

interface InteractiveTimelineProps {
  projectId: string;
  section: TimelineSection;
}

export const InteractiveTimeline = ({
  projectId,
  section,
}: InteractiveTimelineProps) => {
  const { t } = useTranslation();
  const sectionKey = getSectionKey(projectId, section.id);

  return (
    <section className={styles.timelineSection}>
      <h2>{t(`${sectionKey}.title`)}</h2>
      <Timeline items={section.steps.map(id => ({ id, label: t(`${sectionKey}.steps.${id}.label`) }))}>
        {index => {
          const key = `${sectionKey}.steps.${section.steps[index]}`;
          return <><p>{t(`${key}.label`)}</p><h3>{t(`${key}.title`)}</h3><p>{t(`${key}.content`)}</p></>;
        }}
      </Timeline>
    </section>
  );
};
