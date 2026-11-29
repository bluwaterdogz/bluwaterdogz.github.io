import { useTranslation } from "react-i18next";
import { Project } from "../../../service/project/types";
import styles from "./styles.module.scss";
import { PageHeading } from "../../common/page-heading";
import { getSkillsForProject } from "../../../service/project/selectors";
import { SkillPills } from "../../common/skill-pills";

interface ProjectHeaderProps {
  project: Project;
}

export const ProjectHeader = ({ project }: ProjectHeaderProps) => {
  const { t } = useTranslation();
  const projectSkills = getSkillsForProject(project);
  const projectName = t(project.nameKey);

  return (
    <header className={styles.hero}>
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
        <img
          alt=""
          className={styles.image}
          src={project.img ?? "/images/projects/faro/dark_spiral.jpg"}
        />
      </div>
      <SkillPills ariaLabel={t("projects.technologies", { name: projectName })} className={styles.skills} variant="rainbow" skills={projectSkills} />
    </header>
  );
};
