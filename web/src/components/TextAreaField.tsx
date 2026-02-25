import { forwardRef, type ComponentProps } from "react";
import { InputErrorLabel } from "./InputErrorLabel";
import { InputLabel } from "./InputLabel";
import { twMerge } from "@/utils/tailwind";

type TextAreaFieldProps = ComponentProps<"textarea"> & {
  className?: string;
  label?: string;
  helperText?: string;
  required?: boolean;
  error?: { type?: string; message?: string } | undefined;
};

const InputTextArea = forwardRef<HTMLTextAreaElement, TextAreaFieldProps>(
  ({ error, helperText, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-2">
        {helperText != null && (
          <span className="text-12ptW3 text-soft">{helperText}</span>
        )}
        {error != null && <InputErrorLabel message={error.message} />}
        <textarea
          ref={ref}
          {...props}
          className={twMerge(
            // 初期表示時には3行分の高さを持たせている（`min-h-24`）
            "[field-sizing:content] min-h-24 w-full rounded border border-pale bg-extremelyPale px-4 py-4 text-14ptW3 text-default read-only:border-extremelyPale focus:outline-none placeholder:text-pale",
            error != null ? "border-error" : "",
            props.className,
          )}
        />
      </div>
    );
  },
);
InputTextArea.displayName = "InputTextArea";

export const TextAreaField = forwardRef<
  HTMLTextAreaElement,
  TextAreaFieldProps
>(({ label, required, ...props }, ref) => {
  return (
    <>
      {label != null ? (
        <InputLabel text={label} required={required}>
          <InputTextArea {...props} ref={ref} />
        </InputLabel>
      ) : (
        <InputTextArea {...props} ref={ref} />
      )}
    </>
  );
});
TextAreaField.displayName = "TextAreaField";
