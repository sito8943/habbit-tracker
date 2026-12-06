import { Button } from "../../../../shared/components/Button";
import type { OptionGroupProps } from "./types";
import "./styles.css";

/** Segmented single choice: one button per option, the picked one filled */
const OptionGroup = <T extends string>({
  label,
  options,
  value,
  onChange,
}: OptionGroupProps<T>) => (
  <div role="radiogroup" aria-label={label} className="option-group">
    {options.map((option) => (
      <Button
        key={option.value}
        role="radio"
        aria-checked={option.value === value}
        variant={option.value === value ? "filled" : "outlined"}
        color={option.value === value ? "primary" : "secondary"}
        onClick={() => onChange(option.value)}
      >
        {option.label}
      </Button>
    ))}
  </div>
);

export default OptionGroup;
