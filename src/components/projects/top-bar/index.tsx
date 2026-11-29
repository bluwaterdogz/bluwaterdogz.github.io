import { Pill } from "@components/common/pill";
import { TextInput } from "@components/common/text-input";
import styles from "./styles.module.scss";
import { useTranslation } from "react-i18next";
import { ProjectEmployer } from "@service/project/types";
import { projectEmployers } from "@service/project/selectors";

import { SkillFilter } from "@components/projects/skill-filter";

interface TopBarProps {
  activeEmployer: ProjectEmployer | "all";
  onEmployerChange: (employer: ProjectEmployer | "all") => void;
  onSearchChange: (value: string) => void;
  searchTerm: string;
  activeSkills: string[];
  onSkillsChange: (values: string[]) => void;
}

export const TopBar = ({
  activeEmployer,
  onEmployerChange,
  onSearchChange,
  searchTerm,
  activeSkills,
  onSkillsChange,
}: TopBarProps) => {
  const { t } = useTranslation();
  return (
    <div className={styles.topBar}>
      <div className={styles.categories} aria-label={t("projects.jobs.label")}>
        {projectEmployers.map((employer) => (
          <Pill as="button" variant="rainbow" selected={activeEmployer === employer}
            key={employer} onClick={() => onEmployerChange(employer)} type="button">
            {t(`projects.jobs.${employer}`)}
          </Pill>
        ))}
      </div>
      <div className={styles.filters}>
        <TextInput wrapperClassName={styles.search} type="search"
          aria-label={t("projects.search")} placeholder={t("projects.search")}
          leading={<i className="fa fa-search" aria-hidden="true" />}
          value={searchTerm} onChange={event => onSearchChange(event.target.value)} />

        <SkillFilter
          values={activeSkills}
          label={t("projects.skills.label")}
          onValuesChange={onSkillsChange}
        />
      </div>
    </div>
  );
};
