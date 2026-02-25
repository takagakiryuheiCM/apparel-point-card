import { forwardRef, type ComponentProps } from "react";
import { SelectField } from "@/components/SelectField";
import type { Gender } from "@/generated/api/@types";

const GENDER_VALUE_LABEL_PAIRS: {
  value: Gender | "";
  label: string;
}[] = [
  {
    value: "",
    label: "選択してください",
  },
  {
    value: "NOT_SET",
    label: "その他",
  },
  {
    value: "MALE",
    label: "男性",
  },
  {
    value: "FEMALE",
    label: "女性",
  },
];

export const GenderSelectField = forwardRef<
  HTMLSelectElement,
  Partial<ComponentProps<typeof SelectField>>
>(({ ...props }, ref) => (
  <SelectField
    {...props}
    ref={ref}
    label="性別"
    autoComplete="sex"
    options={GENDER_VALUE_LABEL_PAIRS}
  />
));

GenderSelectField.displayName = "GenderSelectField";
