import { StageName } from "@classmethod/aws-util";
import {
  aws_lambda,
  aws_cloudwatch,
  aws_cloudwatch_actions,
  Duration,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName } from "../../util/cdk";

const LogLevels = {
  ERROR: "ERROR",
  WARN: "WARN",
} as const;
type LogLevel = (typeof LogLevels)[keyof typeof LogLevels];

type AlarmProps = {
  /**
   * アラート発報の閾値
   * @default 1
   */
  readonly threshold?: number;
  /**
   * アラート発報の評価期間（分）
   * @default 1
   */
  readonly evaluationPeriods?: number;
};

type LambdaApplicationLogMonitoringConstructProps = {
  /**
   * アラート通知先の SNS アクション。
   */
  readonly notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  /**
   * ログを監視する Lambda 関数
   */
  readonly lambdaFunction: aws_lambda.Function;
  /**
   * 監視対象のLambda関数を識別するID
   */
  readonly functionId: string;
  /**
   * ログレベル "ERROR" の監視設定
   * @default undefined
   */
  readonly logLevelErrorProps?: AlarmProps;
  /**
   * ログレベル "WARNING" の監視設定
   * @default undefined
   */
  readonly logLevelWarningProps?: AlarmProps;
  /**
   * タイムアウトエラー の監視設定
   * @default undefined
   */
  readonly timeoutErrorProps: AlarmProps;
  /**
   * ステージ名
   */
  readonly stageName: StageName;
};

/**
 * Lambda 関数のアプリケーションログを監視する構成を作成するコンストラクト
 */
export class LambdaApplicationLogMonitoringConstruct extends Construct {
  readonly stageName: StageName;
  constructor(
    scope: Construct,
    id: string,
    props: LambdaApplicationLogMonitoringConstructProps,
  ) {
    super(scope, id);

    const {
      lambdaFunction,
      functionId,
      logLevelErrorProps,
      logLevelWarningProps,
      timeoutErrorProps,
      notificationSnsAction,
      stageName,
    } = props;

    this.stageName = stageName;

    if (logLevelErrorProps != null) {
      this.createLogLevelAlarm(
        this,
        LogLevels.ERROR,
        logLevelErrorProps,
        lambdaFunction,
        functionId,
        notificationSnsAction,
      );
    }

    if (logLevelWarningProps != null) {
      this.createLogLevelAlarm(
        this,
        LogLevels.WARN,
        logLevelWarningProps,
        lambdaFunction,
        functionId,
        notificationSnsAction,
      );
    }

    this.createTimeOutAlarm(
      this,
      timeoutErrorProps,
      lambdaFunction,
      functionId,
      notificationSnsAction,
    );
  }

  /**
   * Lambdaのアプリケーションログのアラームを作成
   */
  private createLogLevelAlarm = (
    scope: Construct,
    logLevel: LogLevel,
    alarmProps: AlarmProps,
    lambdaFunction: aws_lambda.Function,
    functionId: string,
    notificationSnsAction: aws_cloudwatch_actions.SnsAction,
  ): void => {
    const metricFilter = lambdaFunction.logGroup.addMetricFilter(
      `${logLevel}MetricFilter`,
      {
        metricNamespace: `Lambda/${functionId}`,
        metricName: logLevel,
        filterPattern: { logPatternString: logLevel },
      },
    );

    const metric = metricFilter.metric({
      period: Duration.minutes(1),
      statistic: aws_cloudwatch.Stats.SUM,
    });

    const alarm = new aws_cloudwatch.Alarm(
      scope,
      `${functionId}${logLevel}Alarm`,
      {
        alarmName: formatResourceName({
          construct: scope,
          stageName: this.stageName,
          name: `${functionId}ApplicationLog${logLevel}`,
          includeDeveloperId: true,
        }),
        metric,
        threshold: alarmProps.threshold ?? 1,
        evaluationPeriods: alarmProps.evaluationPeriods ?? 1,
        treatMissingData: aws_cloudwatch.TreatMissingData.NOT_BREACHING,
      },
    );

    alarm.addAlarmAction(notificationSnsAction);
    alarm.addOkAction(notificationSnsAction);
  };

  /**
   * Lambda タイムアウトエラーのアラームを作成
   */
  private createTimeOutAlarm = (
    scope: Construct,
    alarmProps: AlarmProps,
    lambdaFunction: aws_lambda.Function,
    functionId: string,
    notificationSnsAction: aws_cloudwatch_actions.SnsAction,
  ): void => {
    const metricFilter = lambdaFunction.logGroup.addMetricFilter(
      `${functionId}TimeOutErrorMetricFilter`,
      {
        metricNamespace: `Lambda/${functionId}`,
        metricName: "TimeoutError",
        defaultValue: 0,
        metricValue: "1",
        filterPattern: { logPatternString: "Task timed out" },
      },
    );

    const metric = metricFilter.metric({
      period: Duration.minutes(1),
      statistic: aws_cloudwatch.Stats.SUM,
    });

    const alarm = new aws_cloudwatch.Alarm(scope, `${functionId}TimeOutAlarm`, {
      alarmName: formatResourceName({
        construct: scope,
        stageName: this.stageName,
        name: `${functionId}ApplicationLogTimeOutError`,
        includeDeveloperId: true,
      }),
      metric,
      threshold: alarmProps.threshold ?? 3,
      evaluationPeriods: alarmProps.evaluationPeriods ?? 5,
      treatMissingData: aws_cloudwatch.TreatMissingData.NOT_BREACHING,
      comparisonOperator:
        aws_cloudwatch.ComparisonOperator.GREATER_THAN_OR_EQUAL_TO_THRESHOLD,
    });

    alarm.addAlarmAction(notificationSnsAction);
    alarm.addOkAction(notificationSnsAction);
  };
}
