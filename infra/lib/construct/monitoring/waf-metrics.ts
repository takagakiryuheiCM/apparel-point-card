import { aws_cloudwatch, aws_cloudwatch_actions, aws_wafv2 } from "aws-cdk-lib";
import { Construct } from "constructs";

type WafMetricsMonitoringConstructConstructProps = {
  /**
   * アラート通知先の SNS アクション。
   */
  readonly notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  /**
   * 監視対象の Web ACL のリスト
   */
  readonly webAclList: aws_wafv2.CfnWebACL[];
};

export class WafMetricsMonitoringConstruct extends Construct {
  constructor(
    scope: Construct,
    id: string,
    props: WafMetricsMonitoringConstructConstructProps,
  ) {
    super(scope, id);

    const { notificationSnsAction, webAclList } = props;

    // 各 REST API の監視アラームを作成
    webAclList.forEach((webAcl) => {
      this.createAlarm(webAcl, notificationSnsAction);
    });
  }

  /**
   * WAF Block の監視アラームを作成
   */
  private createAlarm = (
    webAcl: aws_wafv2.CfnWebACL,
    notificationSnsAction: aws_cloudwatch_actions.SnsAction,
  ) => {
    // WAFのブロック通知
    const wafBlockMetric = new aws_cloudwatch.Metric({
      namespace: "AWS/WAFV2",
      metricName: "BlockedRequests",
      dimensionsMap: {
        // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
        WebACL: webAcl.name!,
        Region: "ap-northeast-1",
        Rule: "ALL",
      },
      statistic: "sum",
    });
    const wafBlockAlarm = new aws_cloudwatch.Alarm(this, "WafBlockAlarm", {
      metric: wafBlockMetric.with({ statistic: "sum" }),
      threshold: 3,
      evaluationPeriods: 5,
      treatMissingData: aws_cloudwatch.TreatMissingData.NOT_BREACHING,
      comparisonOperator:
        aws_cloudwatch.ComparisonOperator.GREATER_THAN_THRESHOLD,
    });

    wafBlockAlarm.addAlarmAction(notificationSnsAction);
    wafBlockAlarm.addOkAction(notificationSnsAction);
  };
}
