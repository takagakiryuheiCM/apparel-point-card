import type { Meta, StoryObj } from "@storybook/react";
import { MemberEditPage } from "./MemberEditPage";
import { handlersGetMembersMe } from "@/testing-utils/handlers";

const meta: Meta<typeof MemberEditPage> = {
  title: "Pages/MemberEditPage/Default",
  component: MemberEditPage,
  decorators: [
    (Story) => (
      <div className="flex h-screen w-screen">
        <Story />
      </div>
    ),
  ],
  parameters: {
    msw: {
      handlers: [handlersGetMembersMe.success.official],
    },
  },
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof MemberEditPage>;

export const Default: Story = {
  render: () => <MemberEditPage />,
};
