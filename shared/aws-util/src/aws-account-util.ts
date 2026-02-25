import * as fs from "fs";
import { GetCallerIdentityCommand, STSClient } from "@aws-sdk/client-sts";

export const StageNames = {
  LOCAL: "LOCAL",
  DEV: "DEV",
  STG: "STG",
  PRD: "PRD",
} as const;
export type StageName = (typeof StageNames)[keyof typeof StageNames];

export type AwsAccount = {
  stageName: StageName;
  accountId: string;
};

export type AwsAccounts = ReadonlyArray<AwsAccount>;

/**
 * Fetch AWS accounts from the permission list
 *
 * @returns {AwsAccounts} AWS accounts
 */
const fetchAwsAccounts = (): AwsAccounts =>
  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  JSON.parse(fs.readFileSync("../aws-accounts.json").toString());

export type CheckCurrentAwsAccountResult = {
  currentAwsAccount: AwsAccount;
};

/**
 * Check if currently assuming a role
 */
export const isAssumedRole = async (): Promise<boolean> => {
  const sts = new STSClient({
    region: "ap-northeast-1",
  });

  try {
    // Current AWS account ID
    await sts.send(new GetCallerIdentityCommand({}));
    return true;
  } catch (e: unknown) {
    if (
      (e as Error).message === "Could not load credentials from any providers"
    ) {
      return false;
    }
    throw new Error(`予期せぬエラーです。${{ cause: e }}`);
  }
};

/**
 * Check if the current AWS account is in the permission list
 *
 * @returns {Promise<CheckCurrentAwsAccountResult>} Current AWS account
 */
export const checkCurrentAwsAccount =
  async (): Promise<CheckCurrentAwsAccountResult> => {
    const sts = new STSClient({
      region: "ap-northeast-1",
    });

    // Current AWS account ID
    const getCallerIdentityResult = await sts.send(
      new GetCallerIdentityCommand({}),
    );
    const awsAccountId = getCallerIdentityResult.Account;
    if (awsAccountId == null) {
      throw new Error("AWSアカウントIDが取得できませんでした。");
    }

    // If the AWS account ID is not in the permission list, throw an error
    const awsAccounts = fetchAwsAccounts();
    const foundAwsAccount = awsAccounts.find(
      ({ accountId }) => accountId === awsAccountId,
    );

    if (foundAwsAccount == null) {
      throw new Error(
        `許可されたAWSアカウントではありません。accountId=${awsAccountId}`,
      );
    }

    return {
      currentAwsAccount: foundAwsAccount,
    };
  };
