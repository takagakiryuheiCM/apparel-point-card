import type { Meta, StoryObj } from "@storybook/react";
import { TermsAgreementField } from "./TermsAgreementField";

const meta: Meta<typeof TermsAgreementField> = {
  title: "Components/TermsAgreementField",
  component: TermsAgreementField,
};

// eslint-disable-next-line import/no-default-export
export default meta;

type Story = StoryObj<typeof TermsAgreementField>;

export const Default: Story = {
  render: () => (
    <div className="p-4">
      <TermsAgreementField
        readonly={false}
        isAgreeTerms={false}
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        onChangeAgreeTerms={() => {}}
      />
    </div>
  ),
};

export const Agree: Story = {
  render: () => (
    <div className="p-4">
      <TermsAgreementField
        readonly={false}
        isAgreeTerms={true}
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        onChangeAgreeTerms={() => {}}
      />
    </div>
  ),
};

export const Confirm: Story = {
  render: () => (
    <div className="p-4">
      <TermsAgreementField
        readonly={true}
        isAgreeTerms={true}
        // eslint-disable-next-line @typescript-eslint/no-empty-function
        onChangeAgreeTerms={() => {}}
      />
    </div>
  ),
};
