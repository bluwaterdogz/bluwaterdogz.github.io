import { useTranslation } from "react-i18next";
import { Card } from "@components/common/card";
import type { DecisionsSection as DecisionsSectionData } from "@service/project/types";
import { getSectionKey } from "./section-key";
import styles from "./new-sections.module.scss";

export const DecisionsSection = ({ projectId, section }: { projectId: string; section: DecisionsSectionData }) => {
  const { t, i18n } = useTranslation();
  const key = getSectionKey(projectId, section.id);
  const optional = (path: string) => i18n.exists(`${key}.${path}`) ? t(`${key}.${path}`) : undefined;
  return <section className={styles.section}>
    {optional("title") && <h2>{optional("title")}</h2>}
    {optional("description") && <p>{optional("description")}</p>}
    {section.decisions.map(decision => <div key={decision.id} className={styles.decision}>
      {optional(`items.${decision.id}.title`) && <h3>{optional(`items.${decision.id}.title`)}</h3>}
      {optional(`items.${decision.id}.description`) && <p>{optional(`items.${decision.id}.description`)}</p>}
      <div className={styles.fields}>
        {decision.fields.map(field => {
          const content = optional(`items.${decision.id}.${field}`);
          return content ? <Card key={field} variant="project" className={styles.field}>
            <h4>{t(`projects.detail.decisionFields.${field}`)}</h4><p>{content}</p>
          </Card> : null;
        })}
      </div>
    </div>)}
  </section>;
};
