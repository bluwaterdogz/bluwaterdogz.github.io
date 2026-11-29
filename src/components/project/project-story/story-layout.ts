import type { ProjectStorySection } from "@service/project/types";

type TextSection = Extract<ProjectStorySection, { type: "text" }>;

/** Keep short text runs separate; longer runs become one section with subheadings. */
export const getStoryRows = (sections: ProjectStorySection[]): ProjectStorySection[][] => {
  const rows: ProjectStorySection[][] = [];
  for (let index = 0; index < sections.length;) {
    const section = sections[index];
    if (section.type !== "text" || section.subsections?.length) {
      rows.push([section]);
      index++;
      continue;
    }
    const run: TextSection[] = [];
    while (index < sections.length && sections[index].type === "text" && !(sections[index] as TextSection).subsections?.length) {
      run.push(sections[index++] as TextSection);
    }
    rows.push(run.length > 2 ? [{ ...run[0], subsections: run.slice(1).map(item => item.id) }] : run);
  }
  return rows;
};
