import { skills } from "@service/skill/data";
import { Select } from "@components/common/select";
import { useTranslation } from "react-i18next";

const skillPriority = [
  "3",
  "9",
  "1",
  "2",
  "4",
  "5",
  "29",
  "17",
  "32",
  "26",
  "24",
  "7",
  "8",
  "42",
  "43",
  "44",
  "20",
  "34",
  "33",
  "27",
  "28",
  "35",
  "37",
  "19",
  "16",
  "11",
  "12",
  "10",
  "13",
  "15",
  "18",
  "36",
  "30",
  "31",
  "6",
  "14",
  "25",
  "23",
  "22",
  "21",
  "39",
  "40",
  "41",
];

const prioritizedSkills = skillPriority
  .map((id) => skills.find((skill) => skill.id === id))
  .filter((skill): skill is (typeof skills)[number] => skill != null);

interface SkillFilterProps {
  values: string[];
  label: string;
  onValuesChange: (values: string[]) => void;
}

export const SkillFilter = ({ values, label, onValuesChange }: SkillFilterProps) => {
  const { t } = useTranslation();
  return (
    <Select multiple appearance="pills" label={label}
      placeholder={t("projects.skills.technology")}
      values={values} clearLabel={t("projects.skills.clear")}
      defaultOpen={values.length > 0}
      options={prioritizedSkills.map(skill => ({
        value: skill.id, label: t(`skills.names.${skill.id}`),
        leading: <i className={skill.icon} aria-hidden="true" />,
      }))}
      onValuesChange={onValuesChange} />
  );
};
