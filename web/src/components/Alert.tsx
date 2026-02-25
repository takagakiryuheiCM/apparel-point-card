import { twMerge } from "@/utils/tailwind";

export type AlertProps = {
  /** Message */
  message: string;
  className?: string;
};

export const Alert = ({ message, className }: AlertProps) => {
  return (
    <p
      className={twMerge(
        "mx-[calc(-50vw+50%)] bg-error px-4 py-3 text-12ptW3 text-white",
        className,
      )}
    >
      {message}
    </p>
  );
};
