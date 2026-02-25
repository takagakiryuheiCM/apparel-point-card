import { StageName } from "@classmethod/aws-util";
import {
  aws_cloudwatch_actions,
  aws_route53,
  aws_ses,
  aws_sns,
} from "aws-cdk-lib";
import { EmailSendingEvent } from "aws-cdk-lib/aws-ses";
import { Construct } from "constructs";
import { formatResourceName } from "../util/cdk";
import { SesMetricsMonitoringConstruct } from "./monitoring/ses-metrics";

export type SesConstructProps = {
  /**
   * アラート通知先の SNS アクション。
   */
  readonly notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  /**
   * バウンス・苦情通知先のSNSトピック
   */
  readonly notificationSnsTopic: aws_sns.ITopic;
  /**
   * ステージ名
   */
  readonly stageName: StageName;
  /**
   * メール送信元のドメイン
   */
  readonly domainName: string;
  /**
   * メール送信元のドメイン
   */
  readonly mailFromDomainName: string;
  /**
   * Route53のホストゾーンID
   */
  readonly hostedZoneId: string;
};

export class SesConstruct extends Construct {
  /**
   * SESのメール送信機能
   */
  public readonly emailIdentity: aws_ses.EmailIdentity;

  /**
   * SESの設定セット
   */
  public readonly configurationSet: aws_ses.ConfigurationSet;

  constructor(scope: Construct, id: string, props: SesConstructProps) {
    super(scope, id);

    const { domainName, hostedZoneId, mailFromDomainName } = props;

    // 設定セットを作成
    this.configurationSet = new aws_ses.ConfigurationSet(
      this,
      "ConfigurationSet",
      {
        configurationSetName: formatResourceName({
          construct: scope,
          stageName: props.stageName,
          name: "ses-configuration-set",
        }),
        reputationMetrics: true, // 評判メトリクスを有効化
      },
    );
    this.configurationSet.addEventDestination(
      "BounceAndComplaintEventDestination",
      {
        enabled: true,
        destination: aws_ses.EventDestination.snsTopic(
          props.notificationSnsTopic,
        ),
        events: [
          EmailSendingEvent.BOUNCE,
          EmailSendingEvent.COMPLAINT,
          EmailSendingEvent.REJECT,
        ],
      },
    );

    const hostedZone = aws_route53.HostedZone.fromHostedZoneAttributes(
      this,
      "HostedZone",
      {
        zoneName: domainName,
        hostedZoneId: hostedZoneId,
      },
    );

    // SESのIdentityを作成
    const emailIdentity = new aws_ses.EmailIdentity(this, "Default", {
      identity: aws_ses.Identity.publicHostedZone(hostedZone),
      configurationSet: this.configurationSet,
      /**
       * MEMO: エンベロープFROM(mailFromDomain)はデフォルトではamazonses.comが設定されている。
       * DMARCに準拠する場合エンベロープFROMとヘッダーFROMを一致させる必要があるため、mailFromDomainを設定する。
       * SPF/MXレコードは、下記設定でカスタムドメインを管理するホストゾーンに自動的に設定される。
       */
      mailFromDomain: `${mailFromDomainName}`,
    });
    this.emailIdentity = emailIdentity;

    // DMARCのレコード追加
    new aws_route53.TxtRecord(this, "DmarcRecord", {
      zone: hostedZone,
      recordName: `_dmarc.${mailFromDomainName}`,
      /**
       * MEMO: Gmailのポリシー変更などもあり、メール到達性を上げるためDMARC設定を入れる(1日5000件以上送る場合設定必須)
       * https://support.google.com/a/answer/81126?sjid=7645580525680111300-NC
       *
       * DMARCのp設定はメール受信者に対応を委ねるnoneとする
       * 集約レポートを監視・管理する運用コストを考慮し、レポートの送信先(rua)は設定しない
       */
      values: ["v=DMARC1; p=none;"],
    });

    // SESのメトリクス監視を作成
    new SesMetricsMonitoringConstruct(this, "SesMetricsMonitoring", {
      notificationSnsAction: props.notificationSnsAction,
      stageName: props.stageName,
    });
  }
}
