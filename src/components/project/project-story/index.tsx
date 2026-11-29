import { Project } from "@service/project/types";
import { StorySection } from "./story-section";
import { getStoryRows } from "./story-layout";
import styles from "./styles.module.scss";

interface ProjectStoryProps {
  project: Project;
}

export const ProjectStory = ({ project }: ProjectStoryProps) => (
  <div className={styles.story}>
    {getStoryRows(project.story.sections).flat().map(section => (
      <StorySection key={section.id} projectId={project.id} section={section} />
    ))}
  </div>
);
