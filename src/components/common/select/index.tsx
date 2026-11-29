import { useState, type ReactNode, type KeyboardEvent } from "react";
import { Dropdown } from "@components/common/dropdown";
import { Pill } from "@components/common/pill";
import styles from "./styles.module.scss";

export interface SelectOption {
  value: string;
  label: string;
  leading?: ReactNode;
  disabled?: boolean;
}
interface SelectBaseProps {
  options: SelectOption[];
  label: string;
  placeholder: string;
  className?: string;
  triggerClassName?: string;
  panelClassName?: string;
  optionsClassName?: string;
  appearance?: "list" | "pills";
  defaultOpen?: boolean;
  renderOption?: (option: SelectOption, selected: boolean) => ReactNode;
}
export interface SingleSelectProps extends SelectBaseProps {
  multiple?: false;
  value: string;
  onValueChange: (value: string) => void;
}
export interface MultiSelectProps extends SelectBaseProps {
  multiple: true;
  values: string[];
  onValuesChange: (values: string[]) => void;
  clearLabel?: string;
}
export type SelectProps = SingleSelectProps | MultiSelectProps;

export const Select = (props: SelectProps) => {
  const {
    options, label, placeholder, className = "", triggerClassName = "",
    panelClassName = "", optionsClassName = "", appearance = "list",
    defaultOpen = false, renderOption,
  } = props;
  const [open, setOpen] = useState(defaultOpen);
  const selected = props.multiple ? props.values : [props.value];
  const selectedLabel = options.find(option => option.value === selected[0])?.label;
  const choose = (value: string, button: HTMLButtonElement) => {
    if (props.multiple) {
      props.onValuesChange(selected.includes(value) ? selected.filter(id => id !== value) : [...selected, value]);
    } else {
      props.onValueChange(value);
      setOpen(false);
      button.closest("[data-dropdown]")?.querySelector<HTMLButtonElement>('[aria-haspopup="listbox"]')?.focus();
    }
  };
  const navigate = (event: KeyboardEvent<HTMLButtonElement>) => {
    const keys = ["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const elements = Array.from(event.currentTarget.closest('[role="listbox"]')!
      .querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
    const current = elements.indexOf(event.currentTarget);
    const next = event.key === "Home" ? 0 : event.key === "End" ? elements.length - 1 :
      (current + (event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1) + elements.length) % elements.length;
    elements[next]?.focus();
  };

  return (
    <Dropdown className={className} panelClassName={panelClassName} open={open} onOpenChange={setOpen}
      trigger={triggerProps => (
        <>
          <button {...triggerProps} type="button" aria-haspopup="listbox" aria-label={label}
            className={`${styles.trigger} ${triggerClassName}`}>
            <span>{props.multiple ? placeholder : selectedLabel ?? placeholder}</span>
            <i className="fa fa-chevron-down" aria-hidden="true" />
          </button>
          {props.multiple && props.values.length > 0 && props.clearLabel && (
            <button type="button" className={styles.selectedCount} aria-label={props.clearLabel}
              onClick={() => props.onValuesChange([])}>
              <span className={styles.count}>{props.values.length}</span>
              <span className={styles.clearIcon} aria-hidden="true">×</span>
            </button>
          )}
        </>
      )}>
      <div role="listbox" aria-label={label} aria-multiselectable={props.multiple || undefined}
        className={`${styles.options} ${appearance === "pills" ? styles.pills : ""} ${optionsClassName}`}>
        {options.map(option => {
          const isSelected = selected.includes(option.value);
          const content = renderOption?.(option, isSelected) ?? <>{option.leading}<span>{option.label}</span></>;
          return appearance === "pills" ? (
            <Pill as="button" key={option.value} role="option" aria-selected={isSelected}
              selected={isSelected} disabled={option.disabled}
              onClick={event => choose(option.value, event.currentTarget)} onKeyDown={navigate}>{content}</Pill>
          ) : (
            <button type="button" key={option.value} role="option" aria-selected={isSelected}
              disabled={option.disabled} className={styles.option}
              onClick={event => choose(option.value, event.currentTarget)} onKeyDown={navigate}>{content}</button>
          );
        })}
      </div>
    </Dropdown>
  );
};
