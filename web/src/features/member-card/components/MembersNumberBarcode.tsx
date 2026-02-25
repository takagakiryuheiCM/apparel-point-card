import { type ComponentPropsWithoutRef, type FC } from "react";
import Barcode from "react-barcode";
import type { MemberResponse } from "@/generated/api/@types";

export type Options = {
  width?: number;
  height?: number;
  format?:
    | "CODE39"
    | "CODE128"
    | "EAN13"
    | "ITF14"
    | "MSI"
    | "pharmacode"
    | "codabar"
    | "UPC";
  flat?: string;
  displayValue?: boolean;
  fontOptions?: string;
  font?: string;
  textAlign?: string;
  textPosition?: string;
  textMargin?: number;
  fontSize?: number;
  background?: string;
  lineColor?: string;
  margin?: number;
  marginTop?: number;
  marginBottom?: number;
  marginLeft?: number;
  marginRight?: number;
};

type MembersNumberBarcodeProps = ComponentPropsWithoutRef<"div"> & {
  membersNumber: MemberResponse["membersNumber"];
  barcodeConfig?: Options;
};

export const MembersNumberBarcode: FC<MembersNumberBarcodeProps> = ({
  membersNumber,
  barcodeConfig,
  className,
}) => (
  <div className={className}>
    <Barcode
      value={membersNumber.toString()}
      displayValue={false}
      height={44}
      width={3}
      textMargin={0}
      fontSize={0}
      // TODO: 顧客要件に合わせてバーコード規格を変更する。
      // 実機でのバーコード読み取りテストは必ず実施すること。顧客によっては複数のPOSを使用している場合もあり、すべてのパターンを網羅すること。
      format="EAN13"
      flat="true"
      {...barcodeConfig}
    />
    <p className="mt-[-3px] break-words text-center text-[12px] font-light leading-[18px] tracking-[10px]">
      {membersNumber.toString()}
    </p>
  </div>
);
