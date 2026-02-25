import { StageName } from "@classmethod/aws-util";
import { aws_ssm } from "aws-cdk-lib";
import { Construct } from "constructs";

const fetchParameterByStage = ({
  construct,
  stageName,
  key,
}: {
  construct: Construct;
  stageName: StageName;
  key: string;
}) =>
  aws_ssm.StringParameter.valueForStringParameter(
    construct,
    `/${stageName}/${key}`,
  );

/**
 * Lambda関数の環境変数に設定する秘匿情報を取得する
 */
export const loadLambdaSecretEnv = ({
  construct,
  stageName,
}: {
  construct: Construct;
  stageName: StageName;
}) => ({
  MEMBER_SYSTEM_API_KEY: fetchParameterByStage({
    construct,
    stageName,
    key: "MEMBER_SYSTEM_API_KEY",
  }),
  OAUTH2_CLIENT_ID: fetchParameterByStage({
    construct,
    stageName,
    key: "OAUTH2_CLIENT_ID",
  }),
  OAUTH2_CLIENT_SECRET: fetchParameterByStage({
    construct,
    stageName,
    key: "OAUTH2_CLIENT_SECRET",
  }),
});
