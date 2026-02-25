import { StageName } from "@classmethod/aws-util";
import { aws_wafv2, aws_s3, aws_cloudwatch_actions } from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName } from "../util/cdk";
import { WafMetricsMonitoringConstruct } from "./monitoring/waf-metrics";

type WafConstructProps = {
  wafName: string;
  webAclScope: "REGIONAL" | "CLOUDFRONT";
  webAclRules: aws_wafv2.CfnWebACL.RuleProperty[];
  wafLogBucketName: string;
  notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  stageName: StageName;
};

export class WafConstruct extends Construct {
  public readonly webAcl: aws_wafv2.CfnWebACL;

  constructor(scope: Construct, id: string, props: WafConstructProps) {
    super(scope, id);

    const { webAclScope, webAclRules } = props;

    const webAcl = new aws_wafv2.CfnWebACL(this, "WebAcl", {
      name: formatResourceName({
        construct: scope,
        stageName: props.stageName,
        name: props.wafName,
        includeDeveloperId: true,
      }),
      defaultAction: { allow: {} },
      scope: webAclScope,
      visibilityConfig: {
        cloudWatchMetricsEnabled: true,
        sampledRequestsEnabled: true,
        metricName: "WebAcl",
      },
      /**
       * Web ACL に適用するルールリストの設定。以下理由により別ファイルでの管理としています:
       *
       * - Web ACL の適用対象のリソース種類や機能によって、適したルールを選択可能とするため
       * - ルールは継続的な変更が発生する可能性があり、他の WAF に関する実装とライフサイクルを分けるため
       */
      rules: webAclRules,
    });
    this.webAcl = webAcl;

    /**
     * WAF ログはコストを考慮しS3へ保存
     */
    const wafBucket = new aws_s3.Bucket(this, "WafLogBucket", {
      bucketName: formatResourceName({
        construct: scope,
        stageName: props.stageName,
        name: props.wafLogBucketName,
        includeDeveloperId: true,
        useSuffixStyle: true,
      }),
      accessControl: aws_s3.BucketAccessControl.PRIVATE,
      versioned: true,
      publicReadAccess: false,
      blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
    });
    /**
     * WAF ログ出力設定
     */
    new aws_wafv2.CfnLoggingConfiguration(this, "WafLoggingConfiguration", {
      logDestinationConfigs: [wafBucket.bucketArn],
      resourceArn: webAcl.attrArn,
      loggingFilter: {
        Filters: [
          {
            Behavior: "KEEP",
            Requirement: "MEETS_ANY",
            Conditions: [
              {
                ActionCondition: {
                  Action: "BLOCK",
                },
              },
              {
                ActionCondition: {
                  Action: "COUNT",
                },
              },
              {
                ActionCondition: {
                  Action: "EXCLUDED_AS_COUNT",
                },
              },
            ],
          },
        ],
        DefaultBehavior: "DROP",
      },
    });

    new WafMetricsMonitoringConstruct(this, "WafMetricsMonitoring", {
      notificationSnsAction: props.notificationSnsAction,
      webAclList: [webAcl],
    });
  }
}
