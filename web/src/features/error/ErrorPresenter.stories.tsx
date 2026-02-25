import type { Meta, StoryObj } from "@storybook/react";
import { ErrorPresenter, ErrorPresenterView } from "./ErrorPresenter";

const meta: Meta<typeof ErrorPresenterView> = {
  title: "Features/ErrorPresenter",
  component: ErrorPresenterView,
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

type Story = StoryObj<typeof ErrorPresenterView>;

export const Default: StoryObj<typeof ErrorPresenter> = {
  render: (args) => <ErrorPresenter {...args} />,
  args: {
    error: new Error("エラーが発生しました"),
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    resetErrorBoundary: () => {},
  },
};

export const CustomError: Story = {
  render: (args) => <ErrorPresenterView {...args} />,
  args: {
    errorTitle: "カスタムエラータイトル",
    errorDescription: "エラー説明文",
    children: <span style={{ backgroundColor: "red" }}>カスタムDOM</span>,
  },
};
