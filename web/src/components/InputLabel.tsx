import type { ComponentProps } from "react";
import { twMerge } from "@/utils/tailwind";

type InputLabelProps = ComponentProps<"label"> & {
  children?: React.ReactNode;
  text: string;
  required?: boolean;
};

export const InputLabel = ({
  children,
  text,
  required = false,
  className,
  ...props
}: InputLabelProps) => {
  return (
    <label className={twMerge("block rounded", className)} {...props}>
      <div className="mb-2 flex items-center gap-2">
        <span className="text-14ptW3 font-bold text-dark">{text}</span>
        {required && (
          <span className="rounded bg-error p-1 text-10ptW3 text-white">
            必須
          </span>
        )}
      </div>
      {children}
    </label>
  );
};
