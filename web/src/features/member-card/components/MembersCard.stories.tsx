import type { Meta, StoryObj } from "@storybook/react";
import { MembersCard } from "./MembersCard";

const meta: Meta<typeof MembersCard> = {
  title: "Pages/TopPage/MembersCard",
  component: MembersCard,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof MembersCard>;

export const TemporaryMembersCard: Story = {
  render: (args) => (
    <div className="p-[16px]">
      <MembersCard {...args} />
    </div>
  ),
  args: {
    status: "TEMPORARY",
    point: 100,
    membersNumber: "3000021447577",
  },
};

export const OfficialMembersCard: Story = {
  render: (args) => (
    <div className="p-[16px]">
      <MembersCard {...args} />
    </div>
  ),
  args: {
    status: "OFFICIAL",
    point: 100,
    membersNumber: "3000021447577",
  },
};
