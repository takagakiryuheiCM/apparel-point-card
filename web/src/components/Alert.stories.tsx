import type { Meta, StoryObj } from "@storybook/react";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof Alert>;

export const Default: Story = {
  render: () => (
    <div className="px-4">
      <Alert message="すでに登録されているメールアドレスです" />
    </div>
  ),
};
