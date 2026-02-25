import type { Meta, StoryObj } from "@storybook/react";

import {
  MemberIntegrationPage,
  MemberIntegrationPageView,
} from "./MemberIntegrationPage";

const meta: Meta<typeof MemberIntegrationPage> = {
  title: "Pages/MemberIntegrationPage",
  component: MemberIntegrationPage,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof MemberIntegrationPageView>;

export const Default: Story = {
  render: () => <MemberIntegrationPageView />,
};
