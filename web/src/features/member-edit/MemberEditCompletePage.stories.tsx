import type { Meta, StoryObj } from "@storybook/react";
import { MemberEditCompletePage } from "./MemberEditCompletePage";

const meta: Meta<typeof MemberEditCompletePage> = {
  title: "Pages/MemberEditCompletePage/Default",
  component: MemberEditCompletePage,
  decorators: [
    (Story) => (
      <div className="flex h-screen w-screen">
        <Story />
      </div>
    ),
  ],
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof MemberEditCompletePage>;

export const Default: Story = {
  render: () => <MemberEditCompletePage />,
};
