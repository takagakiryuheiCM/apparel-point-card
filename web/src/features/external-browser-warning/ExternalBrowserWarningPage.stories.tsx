import type { Meta, StoryObj } from "@storybook/react";
import { ExternalBrowserWarningPage } from "./ExternalBrowserWarningPage";

const meta: Meta<typeof ExternalBrowserWarningPage> = {
  title: "Pages/ExternalBrowserWarningPage/Default",
  component: ExternalBrowserWarningPage,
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

type Story = StoryObj<typeof ExternalBrowserWarningPage>;

export const Default: Story = {
  render: () => <ExternalBrowserWarningPage />,
};
