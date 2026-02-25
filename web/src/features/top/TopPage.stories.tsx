import type { Meta, StoryObj } from "@storybook/react";
import { TopPage } from "./TopPage";
import { handlersGetMembersMe } from "@/testing-utils/handlers";

const meta: Meta<typeof TopPage> = {
  title: "Pages/TopPage",
  component: TopPage,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof TopPage>;

export const TemporaryMember: Story = {
  render: () => <TopPage />,
  args: {},
  parameters: {
    msw: {
      handlers: [handlersGetMembersMe.success.temporary],
    },
  },
};

export const OfficialMember: Story = {
  render: () => <TopPage />,
  args: {},
  parameters: {
    msw: {
      handlers: [handlersGetMembersMe.success.official],
    },
  },
};
