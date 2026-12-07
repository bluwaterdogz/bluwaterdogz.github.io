import { PositionedPolyhedron } from "@components/common/polyhedron/positioned-polyhedron";
import Fuse from "fuse.js";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { projects } from "@service/project/data";
import { getSkillsForProject, filterProjects } from "@service/project/selectors";
import { TopBar } from "@components/projects/top-bar";
import styles from "./styles.module.scss";
import { PageHeading } from "@components/common/page-heading";
import { githubProfileUrl } from "@service/consts";
import { ProjectCollection } from "./project-collection";
import { useProjectFilters } from "./use-project-filters";
import { ParallaxLayer } from "@components/common/parallax-layer";

export const ProjectList = () => {
  const { filters, setEmployer, setSearchTerm, setSkills } =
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
        <ParallaxLayer className={styles.headerPolyhedron} speed="fast">
          <PositionedPolyhedron
            placement={{ top: 0, left: 0, width: "100%", height: "100%" }}
            style={{ transform: "scaleX(1.5)" }}
            vertexCount={18}
            initialSpinSpeed={0.06}
            objectOpacity={0.585}
            glowIntensity={0.39}
            depthContrast={1.3}
            fillRatio={0.9}
          />
        </ParallaxLayer>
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
            activeEmployer={filters.employer}
            onEmployerChange={setEmployer}
            onSearchChange={setSearchTerm}
            searchTerm={filters.searchTerm}
            activeSkills={filters.skillIds}
            onSkillsChange={setSkills}
          />
        </div>
      </div>
      <div className={styles.projectList}>
        <ProjectCollection projects={filteredProjects} />
      </div>
    </>
  );
};
