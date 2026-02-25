import type { Meta, StoryObj } from "@storybook/react";
import { NotFoundErrorPage } from "./NotFoundErrorPage";

const meta: Meta<typeof NotFoundErrorPage> = {
  title: "Pages/NotFoundErrorPage",
  component: NotFoundErrorPage,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof NotFoundErrorPage>;

export const Default: Story = {
  render: () => <NotFoundErrorPage />,
  args: {},
};
