import { StageName } from "@classmethod/aws-util";
import {
  aws_dynamodb,
  aws_cloudwatch_actions,
  aws_s3,
  aws_events,
  aws_events_targets,
  RemovalPolicy,
  Duration,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName } from "../util/cdk";
import { LambdaConstruct } from "./lambda-construct";

export type BatchConstructProps = {
  lambdaEnv: { [key: string]: string };
  dynamoDbTables: {
    memberTable: aws_dynamodb.Table;
  };
  notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  stageName: StageName;
  analyzableMemberBucketName: string;
};

export class BatchConstruct extends Construct {
  constructor(scope: Construct, id: string, props: BatchConstructProps) {
    super(scope, id);

    /**
     * LINEミニアプリに登録された会員情報を分析用にS3へCSV出力するバッチ
     */
    const analyzableMemberBucket = new aws_s3.Bucket(
      this,
      "AnalyzableMemberBucket",
      {
        removalPolicy: RemovalPolicy.DESTROY,
        bucketName: formatResourceName({
          construct: scope,
          stageName: props.stageName,
          name: props.analyzableMemberBucketName,
          includeDeveloperId: true,
        }),
        encryption: aws_s3.BucketEncryption.S3_MANAGED,
        blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
        lifecycleRules: [
          {
            id: "AnalyzableMemberBucketLifeCycleRules",
            expiration: Duration.days(30),
          },
        ],
      },
    );
    const exportAnalyzableMemberLambda = new LambdaConstruct(
      this,
      "ExportAnalyzableMemberLambda",
      {
        entry:
          "../server/src/handler/batch/export-analyzable-member-handler.ts",
        environment: {
          ...props.lambdaEnv,
          ANALYZABLE_MEMBER_BUCKET_NAME: analyzableMemberBucket.bucketName,
        },
        notificationSnsAction: props.notificationSnsAction,
        stageName: props.stageName,
        timeout: Duration.minutes(15),
        memorySize: 3538, // 100万件の出力で1436 MB使用したため、200万件までを想定し1vCPU分(1769MB)の2倍を設定
      },
    );

    new aws_events.Rule(this, "ExportAnalyzableMemberLambdaExecutionRule", {
      schedule: aws_events.Schedule.cron({
        hour: "20",
        minute: "0",
      }),
      targets: [
        new aws_events_targets.LambdaFunction(
          exportAnalyzableMemberLambda.function,
        ),
      ],
    });

    // Lambda -> S3の権限付与
    analyzableMemberBucket.grantWrite(exportAnalyzableMemberLambda.function);

    // Lambda -> DynamoDBの権限付与
    props.dynamoDbTables.memberTable.grantReadData(
      exportAnalyzableMemberLambda.function,
    );
  }
}
