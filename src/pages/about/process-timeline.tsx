import { useRandomPolyhedronIcons } from "../../hooks/useRandomPolyhedronIcons";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  JobTimeline,
  JobTimelineItem,
} from "../../components/home/job-timeline";

const processSteps = [
  { key: "align", number: "01" },
  { key: "map", number: "02" },
  { key: "shape", number: "03" },
  { key: "build", number: "04" },
  { key: "verify", number: "05" },
  { key: "improve", number: "06" },
] as const;

interface ProcessTimelineProps {
  className?: string;
}

export const ProcessTimeline = ({ className }: ProcessTimelineProps) => {
  const { t } = useTranslation();
  const icons = useRandomPolyhedronIcons(processSteps.length);
  const items = useMemo<JobTimelineItem[]>(
    () =>
      processSteps.map(({ key, number }, index) => ({
        company: t(`about.process.steps.${key}.title`),
        image: icons[index],
        number,
        summary: t(`about.process.steps.${key}.description`),
      })),
    [t, icons]
  );

  return <JobTimeline className={className} items={items} />;
};
