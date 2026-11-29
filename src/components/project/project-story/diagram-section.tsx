import { useTranslation } from "react-i18next";
import { SystemDiagram } from "@components/common/system-diagram";
import type { DiagramSection as DiagramSectionData } from "@service/project/types";
import { getSectionKey } from "./section-key";
import styles from "./new-sections.module.scss";

export const DiagramSection = ({ projectId, section }: { projectId: string; section: DiagramSectionData }) => {
  const { t, i18n } = useTranslation();
  const key = getSectionKey(projectId, section.id);
  const optional = (path: string) => i18n.exists(`${key}.${path}`) ? t(`${key}.${path}`) : undefined;
  return <section className={styles.section}>
    {optional("title") && <h2>{optional("title")}</h2>}
    {optional("description") && <p>{optional("description")}</p>}
    <SystemDiagram direction={section.direction} showLegend={section.showLegend} ariaLabel={optional("title")}
      nodes={section.nodes.map(node => ({ ...node, label: optional(`nodes.${node.id}.label`), detail: optional(`nodes.${node.id}.detail`), legend: optional(`nodes.${node.id}.legend`),
        icon: undefined,
        items: node.items?.flatMap(id => { const content = optional(`nodes.${node.id}.items.${id}`); return content ? [{ id, content }] : []; }),
      }))}
      edges={section.edges.map(edge => ({ ...edge, label: edge.id ? optional(`edges.${edge.id}.label`) : undefined }))}
      groups={section.groups?.map(group => ({ ...group, label: optional(`groups.${group.id}.label`),
        items: group.items?.flatMap(id => { const content = optional(`groups.${group.id}.items.${id}`); return content ? [{ id, content }] : []; }),
      }))} />
  </section>;
};
