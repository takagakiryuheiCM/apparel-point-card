import { StageName } from "@classmethod/aws-util";
import {
  aws_sns,
  aws_iam,
  aws_chatbot,
  aws_cloudwatch_actions,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName, isInDevelopersStack } from "../util/cdk";

export type SnsConstructProps = {
  slackWorkspaceId: string;
  errorSlackChannelId: string;
  wafBlockSlackChannelId: string;
  stageName: StageName;
};

export class SnsConstruct extends Construct {
  readonly errorNotificationSnsAction: aws_cloudwatch_actions.SnsAction;

  readonly wafBlockNotificationSnsAction: aws_cloudwatch_actions.SnsAction;

  readonly errorNotificationSnsTopic: aws_sns.Topic;

  constructor(scope: Construct, id: string, props: SnsConstructProps) {
    super(scope, id);

    const { errorSlackChannelId, wafBlockSlackChannelId, slackWorkspaceId } =
      props;

    this.errorNotificationSnsTopic = new aws_sns.Topic(this, "ErrorTopic", {});

    this.errorNotificationSnsAction = new aws_cloudwatch_actions.SnsAction(
      this.errorNotificationSnsTopic,
    );
    const wafBlockTopic = new aws_sns.Topic(this, "WafBlockTopic", {});
    this.wafBlockNotificationSnsAction = new aws_cloudwatch_actions.SnsAction(
      wafBlockTopic,
    );

    const chatbotRole = new aws_iam.Role(this, "ChatbotRole", {
      assumedBy: new aws_iam.ServicePrincipal(
        "sns.amazonaws.com",
      ) as aws_iam.IPrincipal,
    });
    chatbotRole.addToPolicy(
      new aws_iam.PolicyStatement({
        resources: ["*"],
        actions: [
          "cloudwatch:Describe*",
          "cloudwatch:Get*",
          "cloudwatch:List*",
        ],
      }),
    );

    // 同一チャネルIDで複数のチャネル設定を作成するとエラーになるため、開発者固有のスタックの場合はスキップする
    if (isInDevelopersStack(scope)) {
      return;
    }

    new aws_chatbot.SlackChannelConfiguration(
      this,
      `ErrorSlackChannelConfiguration`,
      {
        slackChannelConfigurationName: formatResourceName({
          construct: scope,
          stageName: props.stageName,
          name: "ErrorSlackChannelConfig",
          includeDeveloperId: true,
        }),
        role: chatbotRole as aws_iam.IRole,
        slackWorkspaceId,
        slackChannelId: errorSlackChannelId,
        loggingLevel: aws_chatbot.LoggingLevel.ERROR,
        notificationTopics: [this.errorNotificationSnsTopic],
      },
    );
    new aws_chatbot.SlackChannelConfiguration(
      this,
      `WafBlockSlackChannelConfiguration`,
      {
        slackChannelConfigurationName: formatResourceName({
          construct: scope,
          stageName: props.stageName,
          name: "WafBlockSlackChannelConfig",
          includeDeveloperId: true,
        }),
        role: chatbotRole as aws_iam.IRole,
        slackWorkspaceId,
        slackChannelId: wafBlockSlackChannelId,
        loggingLevel: aws_chatbot.LoggingLevel.INFO,
        notificationTopics: [wafBlockTopic],
      },
    );
  }
}
