import { join } from "path";
import { StageName } from "@classmethod/aws-util";
import {
  aws_dynamodb,
  aws_apigateway,
  aws_wafv2,
  aws_cloudwatch_actions,
  aws_ses,
  aws_iam,
  Stack,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import { formatResourceName, isInDevelopersStack } from "../util/cdk";
import { LambdaConstruct } from "./lambda-construct";
import { ApiGatewayMetricsMonitoringConstruct } from "./monitoring/api-gateway-metrics";
import { WafConstruct } from "./waf-construct";
import { webAclRulesForRestApi } from "./web-acl-rules/rest-api";

export type ApiConstructProps = {
  lambdaEnv: { [key: string]: string };
  dynamoDbTables: aws_dynamodb.Table[];
  notificationSnsAction: aws_cloudwatch_actions.SnsAction;
  allowOrigins: string;
  hostedZoneId: string;
  apiDomainName: string;
  apiCertificateArn: string;
  openApiFileName: string;
  wafLogBucketName: string;
  wafBlockNotificationSnsAction: aws_cloudwatch_actions.SnsAction;
  emailIdentity: aws_ses.EmailIdentity;
  sesConfigurationSet: aws_ses.ConfigurationSet;
  stageName: StageName;
};

export class ApiConstruct extends Construct {
  constructor(scope: Construct, id: string, props: ApiConstructProps) {
    super(scope, id);

    /**
     * API Gatewayで使用するLambda
     */
    const apiLambda = new LambdaConstruct(this, `ApiLambda`, {
      entry: "../server/src/handler/api/entrypoint/lambda/handler.ts",
      environment: props.lambdaEnv,
      bundling: {
        commandHooks: {
          beforeBundling(_inputDir: string, _outputDir: string): string[] {
            return [];
          },
          beforeInstall(_inputDir: string, _outputDir: string) {
            return [];
          },
          afterBundling(_inputDir: string, outputDir: string): string[] {
            return [
              `cp ./${props.openApiFileName} ${join(
                outputDir,
                props.openApiFileName,
              )}`,
            ]; // express-openapi-validatorのため
          },
        },
      },
      notificationSnsAction: props.notificationSnsAction,
      stageName: props.stageName,
    });

    // Lambda -> DynamoDBの権限付与
    props.dynamoDbTables.forEach((table) => {
      table.grantReadWriteData(apiLambda.function);
    });

    // Lambda -> SESの権限付与
    props.emailIdentity.grantSendEmail(apiLambda.function);
    apiLambda.function.role?.addToPrincipalPolicy(
      new aws_iam.PolicyStatement({
        actions: ["ses:SendEmail"],
        resources: [
          `arn:aws:ses:${Stack.of(this).region}:${Stack.of(this).account}:configuration-set/${props.sesConfigurationSet.configurationSetName}`,
          `arn:aws:ses:${Stack.of(this).region}:${Stack.of(this).account}:identity/*`,
        ],
      }),
    );

    /**
     * API Gateway
     */
    const apiStageName = "api";

    // ACM
    // MEMO: 実プロジェクトで利用時にコメントアウトを外す
    // const apiCert = aws_certificatemanager.Certificate.fromCertificateArn(
    //   this,
    //   "ApiCustomDomainCertificate",
    //   props.apiCertificateArn,
    // );

    // APIGatewayの定義
    const api = new aws_apigateway.RestApi(this, "Default", {
      // MEMO: 実プロジェクトで利用時にコメントアウトを外す
      // domainName: {
      //   domainName: props.apiDomainName,
      //   certificate: apiCert,
      // },
      deployOptions: {
        stageName: apiStageName,
        tracingEnabled: true,
        loggingLevel: aws_apigateway.MethodLoggingLevel.INFO,
      },
      defaultCorsPreflightOptions: {
        allowOrigins:
          props.allowOrigins !== ""
            ? props.allowOrigins.split(",")
            : aws_apigateway.Cors.ALL_ORIGINS,
        allowMethods: aws_apigateway.Cors.ALL_METHODS,
        allowHeaders: aws_apigateway.Cors.DEFAULT_HEADERS,
      },
      restApiName: formatResourceName({
        construct: scope,
        stageName: props.stageName,
        name: "Api",
        includeDeveloperId: true,
      }),
      cloudWatchRole: true,
      defaultIntegration: new aws_apigateway.MockIntegration({
        requestTemplates: {
          "application/json": '{ "statusCode": 404 }',
        },
        integrationResponses: [
          {
            statusCode: "404",
            responseTemplates: {
              "application/json": JSON.stringify({
                name: "NOT_FOUND",
                message: "Not Found",
              }),
            },
          },
        ],
        passthroughBehavior: aws_apigateway.PassthroughBehavior.NEVER,
      }),
      defaultMethodOptions: {
        methodResponses: [
          {
            statusCode: "404",
          },
        ],
      },
    });

    // Lambdaの紐付け
    api.root.addProxy({
      defaultIntegration: new aws_apigateway.LambdaIntegration(
        apiLambda.function,
      ),
    });

    // カスタムドメイン設定
    // MEMO: 実プロジェクトで利用時にコメントアウトを外す
    // const apiHostedZone = aws_route53.HostedZone.fromHostedZoneAttributes(
    //   scope,
    //   "HostedZone",
    //   {
    //     zoneName: props.apiDomainName,
    //     hostedZoneId: props.hostedZoneId,
    //   },
    // );
    // new aws_route53.ARecord(scope, "CustomDomainAliasRecord", {
    //   zone: apiHostedZone,
    //   target: aws_route53.RecordTarget.fromAlias(
    //     new aws_route53_targets.ApiGateway(api),
    //   ),
    // });

    // 開発環境のコスト削減のため、各開発者の個人環境にはWAFを適用しない
    if (!isInDevelopersStack(scope)) {
      /**
       * API Gatewayの前に置くWAF
       */
      const apiWaf = new WafConstruct(this, "ApiWebAcl", {
        wafName: "ApiWebAcl",
        webAclScope: "REGIONAL",
        webAclRules: webAclRulesForRestApi,
        wafLogBucketName: props.wafLogBucketName,
        notificationSnsAction: props.wafBlockNotificationSnsAction,
        stageName: props.stageName,
      });

      // WebACLとAPI Gatewayの紐付け
      new aws_wafv2.CfnWebACLAssociation(this, "ApiWebAclAssociation", {
        resourceArn: api.deploymentStage.stageArn,
        webAclArn: apiWaf.webAcl.attrArn,
      });
    }

    /**
     * API Gateway のメトリクス監視
     */
    new ApiGatewayMetricsMonitoringConstruct(
      this,
      "ApiGatewayMetricsMonitoring",
      {
        notificationSnsAction: props.notificationSnsAction,
        restApiList: [api],
        stageName: props.stageName,
      },
    );
  }
}
