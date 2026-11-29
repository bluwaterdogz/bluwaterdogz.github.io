import { Select, type SelectOption } from "@components/common/select";
import { InputGroup } from "@components/common/input-group";

export type { SelectOption } from "@components/common/select";

interface CustomSelectProps {
  label: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  value: string;
}

export const CustomSelect = ({ label, onChange, options, value }: CustomSelectProps) => (
  <InputGroup label={label}>
    <Select label={label} placeholder={options[0]?.label ?? label}
      options={options} value={value} onValueChange={onChange} />
  </InputGroup>
);
