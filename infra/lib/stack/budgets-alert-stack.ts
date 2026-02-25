import {
  Stack,
  StackProps,
  aws_budgets,
  aws_chatbot,
  aws_iam,
  aws_sns,
} from "aws-cdk-lib";
import { IPrincipal } from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

export type BudgetsAlertStackProps = StackProps & {
  slackWorkspaceId: string;
  budgetsAlertSlackChannelId: string;
};

export class BudgetsAlertStack extends Stack {
  constructor(scope: Construct, id: string, props: BudgetsAlertStackProps) {
    super(scope, id, props);
    const { slackWorkspaceId, budgetsAlertSlackChannelId } = props;

    /**
     * SNS
     */
    const topic = new aws_sns.Topic(this, "BudgetsAlertTopic");
    topic.addToResourcePolicy(
      new aws_iam.PolicyStatement({
        effect: aws_iam.Effect.ALLOW,
        actions: ["SNS:Publish"],
        principals: [
          new aws_iam.ServicePrincipal("budgets.amazonaws.com"),
        ] as IPrincipal[],
        resources: [topic.topicArn],
      }),
    );

    /**
     * Chatbot
     */
    const chatbotRole = new aws_iam.Role(this, "BudgetsAlertChatbotRole", {
      assumedBy: new aws_iam.ServicePrincipal(
        "sns.amazonaws.com",
      ) as IPrincipal,
    });
    chatbotRole.addToPolicy(
      new aws_iam.PolicyStatement({
        resources: ["*"],
        actions: ["cloudwatch:*"],
      }),
    );

    new aws_chatbot.SlackChannelConfiguration(
      this,
      "BudgetsAlertSlackChannelConfig",
      {
        slackChannelConfigurationName: "BudgetsAlertSlackChannelConfig",
        role: chatbotRole as aws_iam.IRole,
        slackWorkspaceId,
        slackChannelId: budgetsAlertSlackChannelId,
        notificationTopics: [topic],
        loggingLevel: aws_chatbot.LoggingLevel.ERROR,
      },
    );

    /**
     * Budgets
     */
    new aws_budgets.CfnBudget(this, "Budget", {
      budget: {
        budgetType: "COST",
        timeUnit: "DAILY",
        budgetLimit: {
          unit: "USD",
          amount: 10,
        },
      },
      notificationsWithSubscribers: [
        {
          notification: {
            comparisonOperator: "GREATER_THAN",
            notificationType: "ACTUAL",
            threshold: 100,
            thresholdType: "PERCENTAGE",
          },
          subscribers: [
            {
              // SNSに通知する
              subscriptionType: "SNS",
              address: topic.topicArn,
            },
          ],
        },
      ],
    });
  }
}
