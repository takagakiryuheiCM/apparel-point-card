import type { Meta, StoryObj } from "@storybook/react";
import { MembersNumberBarcode } from "./MembersNumberBarcode";

const meta: Meta<typeof MembersNumberBarcode> = {
  title: "Pages/TopPage/MembersNumberBarcode",
  component: MembersNumberBarcode,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof MembersNumberBarcode>;

export const Default: Story = {
  render: (args) => (
    <div className="p-[16px]">
      <MembersNumberBarcode {...args} />
    </div>
  ),
  args: {
    membersNumber: "3000021447577",
    barcodeConfig: {
      height: 40,
      width: 3,
      textMargin: 10,
      fontSize: 12,
      format: "EAN13",
      flat: "true",
    },
  },
};
