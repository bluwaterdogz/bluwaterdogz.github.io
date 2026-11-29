import styles from "./styles.module.scss";
import { useTranslation } from "react-i18next";
import { ProjectEmployer } from "../../../service/project/types";
import { projectEmployers } from "../../../service/project/selectors";

import { SkillFilter } from "../skill-filter";

interface TopBarProps {
  onClearSkills: () => void;
  activeEmployer: ProjectEmployer | "all";
  onEmployerChange: (employer: ProjectEmployer | "all") => void;
  onSearchChange: (value: string) => void;
  searchTerm: string;
  activeSkills: string[];
  handleSkillChange: (skillId: string) => void;
}

export const TopBar = ({
  onClearSkills,
  activeEmployer,
  onEmployerChange,
  onSearchChange,
  searchTerm,
  activeSkills,
  handleSkillChange,
}: TopBarProps) => {
  const { t } = useTranslation();
  return (
    <div className={styles.topBar}>
      <div className={styles.categories} aria-label={t("projects.jobs.label")}>
        {projectEmployers.map((employer) => (
          <button aria-pressed={activeEmployer === employer}
            className={activeEmployer === employer ? styles.active : undefined}
            key={employer} onClick={() => onEmployerChange(employer)} type="button">
            {t(`projects.jobs.${employer}`)}
          </button>
        ))}
      </div>
      <div className={styles.filters}>
      <div className={styles.search}>
        <i className="fa fa-search" aria-hidden="true" />
        <span className={styles.srOnly}>{t("projects.search")}</span>
        <input
          aria-label={t("projects.search")}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder={t("projects.search")}
          type="search"
          value={searchTerm}
        />
      </div>

        <SkillFilter
          onClear={onClearSkills}
          activeSkillIds={activeSkills}
          label={t("projects.skills.label")}
          onToggle={handleSkillChange}
        />
      </div>
    </div>
  );
};
