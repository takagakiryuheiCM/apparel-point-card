import { StageName } from "@classmethod/aws-util";
import { Duration, aws_cloudwatch, aws_cloudwatch_actions } from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName } from "../../util/cdk";

type SesMetricsMonitoringConstructProps = {
  /**
   * アラート通知先の SNS アクション。
   */
  readonly notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  /**
   * ステージ名
   */
  readonly stageName: StageName;
};

export class SesMetricsMonitoringConstruct extends Construct {
  readonly stageName: StageName;

  constructor(
    scope: Construct,
    id: string,
    props: SesMetricsMonitoringConstructProps,
  ) {
    super(scope, id);

    const { notificationSnsAction } = props;
    this.stageName = props.stageName;

    this.createAlarms(scope, notificationSnsAction);
  }

  /**
   * SESの監視アラームを作成
   */
  private createAlarms = (
    scope: Construct,
    notificationSnsAction: aws_cloudwatch_actions.SnsAction,
  ) => {
    // メール送信の失敗を監視するアラームを作成
    const bounceAlarm = new aws_cloudwatch.Alarm(this, "BounceAlarm", {
      alarmName: formatResourceName({
        construct: scope,
        stageName: this.stageName,
        name: "SesBouncedEmails",
        includeDeveloperId: true,
      }),
      metric: new aws_cloudwatch.Metric({
        namespace: "AWS/SES",
        metricName: "Reputation.BounceRate",
        statistic: "Maximum",
        period: Duration.minutes(60),
      }),
      threshold: 0.05, // 5%
      evaluationPeriods: 1,
      comparisonOperator:
        aws_cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: aws_cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    bounceAlarm.addAlarmAction(notificationSnsAction);
    bounceAlarm.addOkAction(notificationSnsAction);

    // メール送信の苦情（スパム報告など）を監視するアラームを作成
    const complaintAlarm = new aws_cloudwatch.Alarm(this, "ComplaintAlarm", {
      alarmName: formatResourceName({
        construct: scope,
        stageName: this.stageName,
        name: "SesComplaintEmails",
        includeDeveloperId: true,
      }),
      metric: new aws_cloudwatch.Metric({
        namespace: "AWS/SES",
        metricName: "Reputation.ComplaintRate",
        statistic: "Maximum",
        period: Duration.minutes(60),
      }),
      threshold: 0.001, // 0.1%
      evaluationPeriods: 1,
      comparisonOperator:
        aws_cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
      treatMissingData: aws_cloudwatch.TreatMissingData.NOT_BREACHING,
    });
    complaintAlarm.addAlarmAction(notificationSnsAction);
    complaintAlarm.addOkAction(notificationSnsAction);
  };
}
