import { twMerge } from "@/utils/tailwind";

type ErrorLabelProps = {
  message?: string | undefined;
  className?: string;
};

export const InputErrorLabel = ({ message, className }: ErrorLabelProps) => {
  return (
    <span className={twMerge("text-12ptW3 text-error", className)}>
      {message}
    </span>
  );
};
