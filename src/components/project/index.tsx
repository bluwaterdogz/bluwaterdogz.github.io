import { PageBackground } from "@components/common/page-background";
import { PageEnder } from "@components/common/page-ender";
import { ProjectContent } from "./project-content";
import { ProjectHeader } from "./project-header";
import { PageShell } from "@components/common/page-shell";
import { projects } from "@service/project/data";
import { Navigate } from "react-router-dom";
import styles from "./styles.module.scss";

interface ProjectProps {
  id: string;
}
export const Project = ({ id }: ProjectProps) => {
  const project = projects.find((item) => item.id === id);

  if (project == null) {
    return <Navigate replace to="/404" />;
  }

  return (
    <PageShell
      ending={<PageEnder />}
      background={<PageBackground />}
      className={styles.projectPage}
      contentClassName={styles.pageContainer}
    >
      <ProjectHeader project={project} />
      <ProjectContent project={project} />
    </PageShell>
  );
};
