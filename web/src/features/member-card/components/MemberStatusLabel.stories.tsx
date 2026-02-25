import type { Meta, StoryObj } from "@storybook/react";
import { MemberStatusLabel } from "./MemberStatusLabel";

const meta: Meta<typeof MemberStatusLabel> = {
  title: "Pages/TopPage/MemberStatusLabel",
  component: MemberStatusLabel,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof MemberStatusLabel>;

export const TemporaryMemberStatusLabel: Story = {
  render: (args) => (
    <div className="p-[16px]">
      <MemberStatusLabel {...args} />
    </div>
  ),
  args: {
    status: "TEMPORARY",
  },
};

export const OfficialMemberStatusLabel: Story = {
  render: (args) => (
    <div className="p-[16px]">
      <MemberStatusLabel {...args} />
    </div>
  ),
  args: {
    status: "OFFICIAL",
  },
};
