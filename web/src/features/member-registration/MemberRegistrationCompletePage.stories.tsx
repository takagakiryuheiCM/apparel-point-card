import type { Meta, StoryObj } from "@storybook/react";
import { MemberRegistrationCompletePage } from "./MemberRegistrationCompletePage";

const meta: Meta<typeof MemberRegistrationCompletePage> = {
  title: "Pages/MemberRegistrationCompletePage/Default",
  component: MemberRegistrationCompletePage,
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

type Story = StoryObj<typeof MemberRegistrationCompletePage>;

export const Default: Story = {
  render: () => <MemberRegistrationCompletePage />,
};
