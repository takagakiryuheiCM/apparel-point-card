import { forwardRef, type ComponentProps } from "react";
import { SelectField } from "@/components/SelectField";
import { PREF_VALUE_LIST } from "@/utils/pref";

const PREF_VALUE_LABEL_PAIRS = [
  { value: "", label: "選択してください" },
].concat(PREF_VALUE_LIST.map((pref) => ({ value: pref, label: pref })));

export const PrefSelectField = forwardRef<
  HTMLSelectElement,
  Partial<ComponentProps<typeof SelectField>>
>(({ ...props }, ref) => (
  <SelectField
    {...props}
    ref={ref}
    label="都道府県"
    options={PREF_VALUE_LABEL_PAIRS}
    autoComplete="address-level1"
  />
));

PrefSelectField.displayName = "PrefSelectField";
