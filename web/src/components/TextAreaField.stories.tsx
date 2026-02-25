import type { Meta, StoryObj } from "@storybook/react";
import { TextAreaField } from "./TextAreaField";

const meta: Meta<typeof TextAreaField> = {
  title: "Components/TextAreaField",
  component: TextAreaField,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof TextAreaField>;

export const Default: Story = {
  render: () => (
    <div className="p-4">
      <TextAreaField />
    </div>
  ),
};

export const Label: Story = {
  render: () => (
    <div className="p-4">
      <TextAreaField label="自己紹介" />
    </div>
  ),
};

export const HelperText: Story = {
  render: () => (
    <div className="p-4">
      <TextAreaField label="自己紹介" helperText="入力してください" />
    </div>
  ),
};

export const Required: Story = {
  render: () => (
    <div className="p-4">
      <TextAreaField label="自己紹介" required />
    </div>
  ),
};

export const Error: Story = {
  render: () => (
    <div className="p-4">
      <TextAreaField
        label="自己紹介"
        error={{ type: "input", message: "入力してください" }}
        helperText="かっこいい文章を書いてね🚀"
        required
      />
    </div>
  ),
};

export const ReadOnly: Story = {
  render: () => (
    <div className="p-4">
      <TextAreaField
        label="自己紹介"
        error={{ type: "input", message: "入力してください" }}
        helperText="かっこいい文章を書いてね🚀"
        required
        readOnly
      />
    </div>
  ),
};
