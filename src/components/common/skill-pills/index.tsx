import { type CSSProperties } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Skill } from "@service/skill/types";
import { Pill, PillList } from "@components/common/pill";

interface SkillPillsProps {
  values?: string[];
  ariaLabel: string;
  className?: string;
  linkTo?: "projects" | "skills" | null;
  onValuesChange?: (ids: string[]) => void;
  skills: Skill[];
  variant?: "default" | "rainbow";
  color?: CSSProperties["color"];
}

export const SkillPills = ({
  values = [], ariaLabel, className = "", linkTo = "projects",
  onValuesChange, skills, variant = "default", color,
}: SkillPillsProps) => {
  const { t } = useTranslation();
  return (
    <PillList aria-label={ariaLabel} className={className}>
      {skills.map(skill => {
        const label = <><i className={skill.icon} aria-hidden="true" /><span>{t(`skills.names.${skill.id}`)}</span></>;
        return (
          <li key={skill.id}>
            {onValuesChange ? (
              <Pill as="button" variant={variant} color={color}
                selected={values.includes(skill.id)} onClick={() => onValuesChange(values.includes(skill.id) ? values.filter(id => id !== skill.id) : [...values, skill.id])}>
                {label}
              </Pill>
            ) : linkTo ? (
              <Pill as={Link} to={`/${linkTo}?skill=${skill.id}`} variant={variant} color={color}>
                {label}
              </Pill>
            ) : <Pill variant={variant} color={color}>{label}</Pill>}
          </li>
        );
      })}
    </PillList>
  );
};
