import type { Meta, StoryObj } from "@storybook/react";
import { TextField } from "./TextField";

const meta: Meta<typeof TextField> = {
  title: "Components/InputText",
  component: TextField,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof TextField>;

export const Default: Story = {
  render: () => (
    <div className="p-4">
      <TextField />
    </div>
  ),
};

export const Placeholder: Story = {
  render: () => (
    <div className="p-4">
      <TextField placeholder="mach@example.com" />
    </div>
  ),
};

export const Label: Story = {
  render: () => (
    <div className="p-4">
      <TextField label="名前" />
    </div>
  ),
};

export const HelperText: Story = {
  render: () => (
    <div className="p-4">
      <TextField label="名前" helperText="半角数字ハイフン無し" />
    </div>
  ),
};

export const Required: Story = {
  render: () => (
    <div className="p-4">
      <TextField label="名前" required />
    </div>
  ),
};

export const Error: Story = {
  render: () => (
    <div className="p-4">
      <TextField
        label="名前"
        error={{ type: "input", message: "半角数字を使用してください" }}
        helperText="半角数字ハイフン無し"
        required
      />
    </div>
  ),
};

export const ReadOnly: Story = {
  render: () => (
    <div className="p-4">
      <TextField
        label="名前"
        error={{ type: "input", message: "半角数字を使用してください" }}
        helperText="半角数字ハイフン無し"
        required
        readOnly
      />
    </div>
  ),
};
