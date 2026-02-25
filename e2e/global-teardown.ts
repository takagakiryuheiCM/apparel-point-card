import { checkCurrentAwsAccount } from "@classmethod/aws-util";

/**
 * Playwright グローバルSetup
 */
const globalSetup = async (): Promise<void> => {
  const { currentAwsAccount } = await checkCurrentAwsAccount();

  // eslint-disable-next-line no-console
  console.log(
    `E2Eテストを終了します。stageName=${currentAwsAccount.stageName},awsAccountId=${currentAwsAccount.accountId}`,
  );
};

// eslint-disable-next-line import/no-default-export
export default globalSetup;
