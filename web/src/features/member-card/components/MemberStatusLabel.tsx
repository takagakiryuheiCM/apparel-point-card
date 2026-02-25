import clsx from "clsx";
import { type ComponentPropsWithoutRef } from "react";
import type { MemberResponse } from "@/generated/api/@types";

type MembershipCardProps = ComponentPropsWithoutRef<"div"> & {
  status: MemberResponse["status"];
};

export const MemberStatusLabel = ({
  status,
  className,
}: MembershipCardProps): JSX.Element => {
  return (
    <div
      className={clsx(
        "flex h-[18px] w-[60px] items-center justify-center rounded-[9px] bg-black ", // TODO: 顧客の会員制度に合わせて色や文言を変更する
        className,
      )}
    >
      <div className="text-[12px] font-light leading-[12px] text-white">
        {status === "TEMPORARY" ? "仮会員" : "本会員"}
      </div>
    </div>
  );
};
