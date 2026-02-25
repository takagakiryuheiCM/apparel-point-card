import { forwardRef, type ComponentProps } from "react";
import { InputErrorLabel } from "./InputErrorLabel";
import { InputLabel } from "./InputLabel";
import { twMerge } from "@/utils/tailwind";

type TextFieldProps = ComponentProps<"input"> & {
  label?: string;
  helperText?: string;
  required?: boolean;
  // RHFに依存させないため、FieldError型を使用しない
  error?: { type?: string; message?: string } | undefined;
};

const InputText = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ error, helperText, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2">
        {helperText != null && (
          <span className="text-12ptW3 text-soft">{helperText}</span>
        )}
        {error != null && <InputErrorLabel message={error.message} />}
        <input
          type="text"
          ref={ref}
          {...props}
          className={twMerge(
            "h-12 w-full rounded border border-pale bg-extremelyPale px-4 text-14ptW3 text-default read-only:border-extremelyPale focus:outline-none placeholder:text-pale",
            error != null ? "border-error" : "",
          )}
        />
      </div>
    );
  },
);
InputText.displayName = "InputText";

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(
  ({ label, required, ...props }, ref) => {
    return (
      <>
        {label != null ? (
          <InputLabel text={label} required={required}>
            <InputText {...props} ref={ref} />
          </InputLabel>
        ) : (
          <InputText {...props} ref={ref} />
        )}
      </>
    );
  },
);
TextField.displayName = "TextField";
