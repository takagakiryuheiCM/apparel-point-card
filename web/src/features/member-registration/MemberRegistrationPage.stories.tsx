import type { Meta, StoryObj } from "@storybook/react";
import { ErrorBoundary } from "react-error-boundary";
import { MemberRegistrationPage } from "./MemberRegistrationPage";
import { ErrorPresenter } from "@/features/error";

const meta: Meta<typeof MemberRegistrationPage> = {
  title: "Pages/MemberRegistrationPage/Default",
  component: MemberRegistrationPage,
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

type Story = StoryObj<typeof MemberRegistrationPage>;

export const Default: Story = {
  render: () => (
    <ErrorBoundary FallbackComponent={ErrorPresenter}>
      <MemberRegistrationPage />
    </ErrorBoundary>
  ),
};
