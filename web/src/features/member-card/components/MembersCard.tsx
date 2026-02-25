import clsx from "clsx";
import { type ComponentPropsWithoutRef } from "react";
import { MemberStatusLabel } from "./MemberStatusLabel";
import { MembersNumberBarcode } from "./MembersNumberBarcode";
import type { MemberResponse } from "@/generated/api/@types";

type MembershipCardProps = ComponentPropsWithoutRef<"div"> & {
  point: MemberResponse["point"];
  membersNumber: MemberResponse["membersNumber"];
  status: MemberResponse["status"];
};

export const MembersCard = ({
  point,
  membersNumber,
  status,
  className,
}: MembershipCardProps): JSX.Element => {
  return (
    <div
      className={clsx(
        "flex h-[213px] w-full flex-col justify-end rounded-lg bg-gradient-to-b shadow-medium",
        status === "TEMPORARY" && {
          "from-[#CDCDCD]": true, // TODO: 券面の色を顧客要件に合わせて変更する
          // HACK: Figmaのスタイルでは同じような見た目にならなかったので`via`を追加
          "via-[#FFFFFF]": true,
          "to-[#FFFFFF]": true,
        },
        status === "OFFICIAL" && {
          "from-[#FFE1B3]": true, // TODO: 券面の色を顧客要件に合わせて変更する
          // HACK: Figmaのスタイルでは同じような見た目にならなかったので`via`を追加
          "via-[#FFFFFF]": true,
          "to-[#FFFFFF]": true,
        },
        className,
      )}
    >
      <div className="flex h-12 items-end bg-white">
        <MemberStatusLabel className="mb-2 ml-4" status={status} />
        <div className="ml-auto text-[32px] font-bold leading-[32px]">
          {point}
        </div>
        <div className="ml-2 mr-4 text-16ptW3">pt</div>
      </div>
      <div className="flex h-[93px] items-center justify-center rounded-b-lg bg-white">
        <MembersNumberBarcode membersNumber={membersNumber} />
      </div>
    </div>
  );
};
