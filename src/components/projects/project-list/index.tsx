import { PositionedPolyhedron } from "../../common/polyhedron/positioned-polyhedron";
import Fuse from "fuse.js";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { projects } from "../../../service/project/data";
import { getSkillsForProject, filterProjects } from "../../../service/project/selectors";
import { TopBar } from "../top-bar";
import styles from "./styles.module.scss";
import { PageHeading } from "../../common/page-heading";
import { githubProfileUrl } from "../../../service/consts";
import { ProjectCollection } from "./project-collection";
import { useProjectFilters } from "./use-project-filters";

export const ProjectList = () => {
  const { filters, setEmployer, setSearchTerm, toggleSkill, clearSkills } =
    useProjectFilters();
  const { t } = useTranslation();

  const formattedProjects = useMemo(
    () =>
      projects.map((project) => ({
        ...project,
        description: t(`data.projects.description.${project.id}`),
        name: t(project.nameKey),
        company: t(`projects.jobs.${project.employer}`),
        technologies: getSkillsForProject(project).map(skill => t(`skills.names.${skill.id}`)),
        storyText: JSON.stringify(t(`data.projects.stories.${project.id}`, { returnObjects: true })),
      })),
    [t]
  );

  const filteredProjects = useMemo(() => {
    const matchingProjects = filterProjects(formattedProjects, filters);
    if (filters.searchTerm.trim() === "") return matchingProjects;

    const fuse = new Fuse(matchingProjects, {
      keys: [{ name: "name", weight: 2 }, "description", "company", "technologies", "storyText"],
      ignoreLocation: true,
      threshold: 0.3,
    });

    return fuse.search(filters.searchTerm).map((result) => result.item);
  }, [filters, formattedProjects]);

  return (
    <>
      <div className={styles.header}>
        <PositionedPolyhedron
          className={styles.headerPolyhedron}
          placement={{ top: 0, right: 0, width: "38%", height: "240px" }}
          style={{ transform: "scaleX(1.5)" }}
          initialSpinSpeed={0.06}
          objectOpacity={0.585}
          glowIntensity={0.39}
          depthContrast={1.3}
          fillRatio={0.9}
        />
        <PageHeading
          className={styles.introduction}
          description={t("projects.introduction")}
          descriptionClassName={styles.description}
          eyebrow={t("projects.eyebrow")}
          title={t("projects.title")}
        >


          <a
            className={styles.githubLink}
            href={githubProfileUrl}
            rel="noreferrer"
            target="_blank"
          >
            <i className="devicon-github-original" aria-hidden="true" />
            {t("projects.github")}

          </a>

        </PageHeading>
        <div className={styles.controls}>
          <TopBar
            onClearSkills={clearSkills}
            activeEmployer={filters.employer}
            onEmployerChange={setEmployer}
            onSearchChange={setSearchTerm}
            searchTerm={filters.searchTerm}
            activeSkills={filters.skillIds}
            handleSkillChange={toggleSkill}
          />
        </div>
      </div>
      <div className={styles.projectList}>
        <ProjectCollection projects={filteredProjects} />
      </div>
    </>
  );
};
