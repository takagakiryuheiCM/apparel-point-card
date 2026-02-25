import { Stack, StackProps } from "aws-cdk-lib";
import { Construct } from "constructs";

import { Config } from "../../config-type";
import { ApiConstruct } from "../construct/api-construct";
import { BatchConstruct } from "../construct/batch-construct";
import { DynamoDbConstruct } from "../construct/dynamodb-construct";
import { SesConstruct } from "../construct/ses-construct";
import { SnsConstruct } from "../construct/sns-construct";
import { loadLambdaSecretEnv } from "../util/ssm";

type ServerStackProps = StackProps & {
  config: Config;
};

export class ServerStack extends Stack {
  constructor(scope: Construct, id: string, props: ServerStackProps) {
    super(scope, id, props);

    const { MEMBER_SYSTEM_API_KEY, OAUTH2_CLIENT_ID, OAUTH2_CLIENT_SECRET } =
      loadLambdaSecretEnv({
        construct: this,
        stageName: props.config.stageName,
      });

    const {
      errorNotificationSnsAction,
      wafBlockNotificationSnsAction,
      errorNotificationSnsTopic,
    } = new SnsConstruct(this, "SnsConstruct", {
      slackWorkspaceId: props.config.slackWorkspaceId,
      errorSlackChannelId: props.config.errorSlackChannelId,
      wafBlockSlackChannelId: props.config.wafBlockSlackChannelId,
      stageName: props.config.stageName,
    });

    const { emailIdentity, configurationSet } = new SesConstruct(
      this,
      "SesConstruct",
      {
        notificationSnsAction: errorNotificationSnsAction,
        notificationSnsTopic: errorNotificationSnsTopic,
        domainName: props.config.webDomainName,
        mailFromDomainName: props.config.mailFromDomainName,
        hostedZoneId: props.config.hostedZoneId,
        stageName: props.config.stageName,
      },
    );

    const dynamoDbTables = new DynamoDbConstruct(this, "DynamoDbConstruct", {
      notificationSnsAction: errorNotificationSnsAction,
      stageName: props.config.stageName,
    });

    /** DDBテーブル名 */
    const dynamoDbTableNameEnv = {
      MEMBER_TABLE_NAME: dynamoDbTables.memberTable.tableName,
      MEMBERS_NUMBER_TABLE_NAME: dynamoDbTables.membersNumberTable.tableName,
      AUTHORIZATION_STATE_TABLE_NAME:
        dynamoDbTables.authorizationStateTable.tableName,
    };

    /**
     * API コンストラクト
     *
     * MEMO: Lambda に固定送信 IP（NAT 経由）が必要になる等の要件がある場合は、VPC + NAT Gateway 構成を採用する。実装例はB案件を参照。
     * https://github.com/classmethod-internal/{bから始まる案件名}-membership-card
     */
    new ApiConstruct(this, "ApiConstruct", {
      lambdaEnv: {
        ...dynamoDbTableNameEnv,
        TZ: "Asia/Tokyo",
        SERVICE_NAME: props.config.serviceName,
        LOG_LEVEL: props.config.logLevel,
        STAGE_NAME: props.config.stageName,
        LINE_APP_ALLOW_ORIGINS: props.config.allowOrigins.join(","),
        IS_LINE_AUTH_CLIENT_DUMMIED: props.config.isLineAuthClientDummied
          ? "true"
          : "false",
        LINE_CHANNEL_IDS: props.config.lineChannelIds.join(","),
        MEMBER_SYSTEM_API_KEY,
        MEMBER_SYSTEM_API_URL: props.config.memberSystemApiUrl,
        OPEN_API_FILE_NAME: props.config.openApiFileName,
        OAUTH2_CLIENT_ID,
        OAUTH2_CLIENT_SECRET,
        OAUTH2_REDIRECT_URI: props.config.oauth2RedirectUri,
        OAUTH2_AUTHORIZATION_ENDPOINT_URL:
          props.config.oauth2AuthorizationEndpointUrl,
        OAUTH2_TOKEN_ENDPOINT_URL: props.config.oauth2TokenEndpointUrl,
        MAIL_FROM_DOMAIN_NAME: props.config.mailFromDomainName,
        MAIL_CONFIGURATION_SET_NAME: configurationSet.configurationSetName,
      },
      dynamoDbTables: [
        dynamoDbTables.memberTable,
        dynamoDbTables.membersNumberTable,
        dynamoDbTables.authorizationStateTable,
      ],
      notificationSnsAction: errorNotificationSnsAction,
      wafBlockNotificationSnsAction: wafBlockNotificationSnsAction,
      allowOrigins: props.config.allowOrigins.join(","),
      hostedZoneId: props.config.hostedZoneId,
      apiDomainName: props.config.apiDomainName,
      apiCertificateArn: props.config.apiCertificateArn,
      openApiFileName: props.config.openApiFileName,
      wafLogBucketName: props.config.wafLogBucketName,
      emailIdentity: emailIdentity,
      sesConfigurationSet: configurationSet,
      stageName: props.config.stageName,
    });

    new BatchConstruct(this, "Batch", {
      lambdaEnv: {
        MEMBER_TABLE_NAME: dynamoDbTables.memberTable.tableName,
        LOG_LEVEL: props.config.logLevel,
        SERVICE_NAME: props.config.serviceName,
      },
      dynamoDbTables: dynamoDbTables,
      notificationSnsAction: errorNotificationSnsAction,
      stageName: props.config.stageName,
      analyzableMemberBucketName: props.config.analyzableMemberBucketName,
    });
  }
}
