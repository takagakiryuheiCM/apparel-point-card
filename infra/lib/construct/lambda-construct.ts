import { StageName } from "@classmethod/aws-util";
import {
  Duration,
  RemovalPolicy,
  aws_logs,
  aws_cloudwatch_actions as cloudwatch_actions,
} from "aws-cdk-lib";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as nodejs from "aws-cdk-lib/aws-lambda-nodejs";
import { Construct } from "constructs";
import { formatResourceName } from "../util/cdk";
import { LambdaApplicationLogMonitoringConstruct } from "./monitoring/lambda-application-log";

export type LambdaConstructProps = {
  notificationSnsAction: cloudwatch_actions.SnsAction;
  stageName: StageName;
} & nodejs.NodejsFunctionProps;

export class LambdaConstruct extends Construct {
  readonly function: nodejs.NodejsFunction;

  constructor(scope: Construct, id: string, props: LambdaConstructProps) {
    super(scope, id);

    const { bundling, ...rest } = props;
    const defaultBundlingOptions = {
      sourceMap: true,
    };
    const functionName = formatResourceName({
      construct: scope,
      stageName: props.stageName,
      name: id,
      includeDeveloperId: true,
    });
    this.function = new nodejs.NodejsFunction(this, "Resource", {
      functionName,
      handler: "handler",
      tracing: lambda.Tracing.ACTIVE,
      runtime: lambda.Runtime.NODEJS_22_X,
      timeout: Duration.seconds(5),
      // MEMO: デフォルトでは 1769MB(1vCPU相当) を割り当てる
      // @see https://docs.aws.amazon.com/ja_jp/lambda/latest/dg/configuration-function-common.html#configuration-memory-console
      memorySize: 1769,
      logGroup: new aws_logs.LogGroup(this, "LogGroup", {
        logGroupName: `/aws/lambda/${functionName}`,
        removalPolicy: RemovalPolicy.DESTROY, // TODO: 必要に応じて RETAIN に変更
        retention: aws_logs.RetentionDays.SIX_MONTHS, // TODO: 要件に合わせて変更
      }),
      bundling: {
        ...bundling,
        ...defaultBundlingOptions,
      },
      architecture: lambda.Architecture.ARM_64,
      ...rest,
    });

    new LambdaApplicationLogMonitoringConstruct(
      this,
      `${functionName}MetricsMonitoring`,
      {
        notificationSnsAction: props.notificationSnsAction,
        lambdaFunction: this.function,
        functionId: id,
        logLevelErrorProps: {
          threshold: 1,
          evaluationPeriods: 1,
        },
        timeoutErrorProps: {
          threshold: 3,
          evaluationPeriods: 5,
        },
        stageName: props.stageName,
      },
    );
  }
}
