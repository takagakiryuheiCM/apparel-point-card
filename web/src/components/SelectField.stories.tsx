import type { Meta, StoryObj } from "@storybook/react";
import { SelectField } from "./SelectField";

const meta: Meta<typeof SelectField> = {
  title: "Components/SelectField",
  component: SelectField,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof SelectField>;

const options = [
  { label: "選択肢1", value: "1" },
  { label: "選択肢2", value: "2" },
  { label: "選択肢3", value: "3" },
];

export const Default: Story = {
  render: () => (
    <div className="p-4">
      <SelectField options={options} />
    </div>
  ),
};

export const Label: Story = {
  render: () => (
    <div className="p-4">
      <SelectField label="名前" options={options} />
    </div>
  ),
};

export const HelperText: Story = {
  render: () => (
    <div className="p-4">
      <SelectField
        label="名前"
        helperText="選択してください"
        options={options}
      />
    </div>
  ),
};

export const Required: Story = {
  render: () => (
    <div className="p-4">
      <SelectField label="名前" required options={options} />
    </div>
  ),
};

export const Error: Story = {
  render: () => (
    <div className="p-4">
      <SelectField
        label="名前"
        error={{ type: "input", message: "選択してください" }}
        helperText="選択してください"
        options={options}
        required
      />
    </div>
  ),
};

export const ReadOnly: Story = {
  render: () => (
    <div className="p-4">
      <SelectField
        label="名前"
        error={{ type: "input", message: "選択が必要です" }}
        helperText="選択してください"
        options={options}
        required
        readOnly
      />
    </div>
  ),
};
