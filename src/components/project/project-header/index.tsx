import { PositionedPolyhedron } from "@components/common/polyhedron/positioned-polyhedron";
import { useTranslation } from "react-i18next";
import { Project } from "@service/project/types";
import styles from "./styles.module.scss";
import { PageHeading } from "@components/common/page-heading";
import { getSkillsForProject } from "@service/project/selectors";
import { SkillPills } from "@components/common/skill-pills";

interface ProjectHeaderProps {
  project: Project;
}

export const ProjectHeader = ({ project }: ProjectHeaderProps) => {
  const { t } = useTranslation();
  const projectSkills = getSkillsForProject(project);
  const projectName = t(project.nameKey);

  return (
    <header className={styles.hero}>
      <PositionedPolyhedron className={styles.backgroundPolyhedron}
        placement={{ top: 0, right: 0, width: "32%", height: "320px" }}
        vertexCount={18} initialSpinSpeed={0.06} objectOpacity={0.45}
        glowIntensity={0.3} depthContrast={1.3} fillRatio={0.9} />
      <div className={styles.container}>
        <PageHeading
          className={styles.copy}
          description={t(`data.projects.stories.${project.id}.kicker`)}
          descriptionClassName={styles.description}
          eyebrow={t(`projects.jobs.${project.employer}`)}
          title={projectName}
        >
          <p className={styles.summary}>
            {t(`data.projects.stories.${project.id}.summary`)}
          </p>
        </PageHeading>
        <div className={styles.polyhedron}>
          {/* <InteractivePolyhedron initialSpinSpeed={0.3} /> */}
        </div>
      </div>
      <SkillPills ariaLabel={t("projects.technologies", { name: projectName })} className={styles.skills} variant="rainbow" skills={projectSkills} />
    </header>
  );
};
