import { StageName } from "@classmethod/aws-util";
import {
  RemovalPolicy,
  aws_cloudwatch_actions,
  aws_dynamodb,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName } from "../util/cdk";
import { DynamoDbMetricsMonitoringConstruct } from "./monitoring/dynamodb-metrics";

type DynamoDbConstructProps = {
  notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  stageName: StageName;
};

export class DynamoDbConstruct extends Construct {
  memberTable: aws_dynamodb.Table;

  membersNumberTable: aws_dynamodb.Table;

  authorizationStateTable: aws_dynamodb.Table;

  constructor(scope: Construct, id: string, props: DynamoDbConstructProps) {
    super(scope, id);

    // 会員
    this.memberTable = new aws_dynamodb.Table(this, "MemberTable", {
      partitionKey: {
        name: "id",
        type: aws_dynamodb.AttributeType.STRING,
      },
      billingMode: aws_dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE,
      tableName: formatResourceName({
        construct: scope,
        stageName: props.stageName,
        name: "Member",
        includeDeveloperId: true,
      }),
      pointInTimeRecovery: true,
    });

    // メンバーズナンバー
    this.membersNumberTable = new aws_dynamodb.Table(
      this,
      "MembersNumberTable",
      {
        partitionKey: {
          name: "membersNumber",
          type: aws_dynamodb.AttributeType.STRING,
        },
        billingMode: aws_dynamodb.BillingMode.PAY_PER_REQUEST,
        removalPolicy: RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE,
        tableName: formatResourceName({
          construct: scope,
          stageName: props.stageName,
          name: "MembersNumber",
          includeDeveloperId: true,
        }),
        pointInTimeRecovery: true,
      },
    );
    this.membersNumberTable.addGlobalSecondaryIndex({
      indexName: "unUsedNumberIndex",
      partitionKey: {
        name: "unUsedNumber",
        type: aws_dynamodb.AttributeType.STRING,
      },
      projectionType: aws_dynamodb.ProjectionType.ALL,
    });

    // 認可状態
    this.authorizationStateTable = new aws_dynamodb.Table(
      this,
      "AuthorizationStateTable",
      {
        partitionKey: {
          name: "memberId",
          type: aws_dynamodb.AttributeType.STRING,
        },
        billingMode: aws_dynamodb.BillingMode.PAY_PER_REQUEST,
        removalPolicy: RemovalPolicy.RETAIN_ON_UPDATE_OR_DELETE,
        tableName: formatResourceName({
          construct: scope,
          stageName: props.stageName,
          name: "AuthorizationState",
          includeDeveloperId: true,
        }),
        pointInTimeRecovery: false,
        timeToLiveAttribute: "authorizationStateExpiredAt",
      },
    );

    // DynamoDB のメトリクス監視
    new DynamoDbMetricsMonitoringConstruct(this, "DynamoDbMetricsMonitoring", {
      notificationSnsAction: props.notificationSnsAction,
      tableList: [this.memberTable, this.membersNumberTable],
      tableIndexList: [
        {
          table: this.membersNumberTable,
          indexName: "unUsedNumberIndex",
        },
      ],
      stageName: props.stageName,
    });
  }
}
