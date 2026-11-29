import { PageBackground } from "@components/common/page-background";
import { ProjectList } from "@components/projects/project-list";
import styles from "./styles.module.scss";
import { PageShell } from "@components/common/page-shell";

export const ProjectsPage = () => {
  return (
    <PageShell
      background={<PageBackground />}
      className={styles.projectsPage}
      contentClassName={styles.pageContainer}
    >
      <ProjectList />
    </PageShell>
  );
};
