import { forwardRef, type ComponentProps } from "react";
import ChevronDownIcon from "../assets/chevron-down.svg";
import { InputErrorLabel } from "./InputErrorLabel";
import { InputLabel } from "./InputLabel";
import { twMerge } from "@/utils/tailwind";

type SelectFieldOption<ValueT = string> = {
  label: string;
  value: ValueT | undefined;
};

type SelectFieldProps = ComponentProps<"select"> & {
  label?: string;
  helperText?: string;
  // RHFに依存させないため、FieldError型を使用しない
  error?: { type?: string; message?: string } | undefined;
  required?: boolean;
  options: SelectFieldOption[];
  readOnly?: boolean;
};

const Select = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ options, helperText, error, readOnly, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2">
        {helperText != null && (
          <span className="text-9ptW3 text-soft">{helperText}</span>
        )}
        {error != null && <InputErrorLabel message={error.message} />}
        <div className="relative">
          <select
            ref={ref}
            className={twMerge(
              "block h-12 w-full appearance-none rounded border border-pale bg-extremelyPale px-4 text-14ptW3 text-default focus:outline-none disabled:border-extremelyPale invalid:text-pale",
              error != null ? "border-error" : "",
            )}
            disabled={readOnly}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {readOnly !== true && (
            <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center px-2 text-default">
              <img src={ChevronDownIcon} alt="" />
            </div>
          )}
        </div>
      </div>
    );
  },
);

Select.displayName = "Select";

export const SelectField = forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, required, ...props }, ref) => {
    return (
      <>
        {label != null ? (
          <InputLabel text={label} required={required}>
            <Select {...props} required={required} ref={ref} />
          </InputLabel>
        ) : (
          <Select {...props} required={required} ref={ref} />
        )}
      </>
    );
  },
);

SelectField.displayName = "SelectField";
