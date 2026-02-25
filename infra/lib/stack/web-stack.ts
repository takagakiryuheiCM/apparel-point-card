import { existsSync } from "fs";
import { resolve } from "path";
import {
  Stack,
  type StackProps,
  aws_s3,
  aws_cloudfront,
  aws_cloudfront_origins,
  aws_s3_deployment,
  aws_iam,
  RemovalPolicy,
  Duration,
  aws_route53,
  aws_route53_targets,
  aws_certificatemanager,
} from "aws-cdk-lib";
import type { Construct } from "constructs";
import { Config } from "../../config-type";
import { formatResourceName } from "../util/cdk";

type WebStackProps = StackProps & { config: Config };

export class WebStack extends Stack {
  constructor(scope: Construct, id: string, props: WebStackProps) {
    super(scope, id, props);

    const webBucket = new aws_s3.Bucket(this, "WebBucket", {
      removalPolicy: RemovalPolicy.DESTROY,
      bucketName: formatResourceName({
        construct: scope,
        stageName: props.config.stageName,
        name: props.config.webBucketName,
        includeDeveloperId: true,
      }),
      encryption: aws_s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
    });

    const originAccessIdentity = new aws_cloudfront.OriginAccessIdentity(
      this,
      "WebOriginAccessIdentity",
    );

    const webSiteBucketPolicyStatement = new aws_iam.PolicyStatement({
      actions: ["s3:GetObject"],
      effect: aws_iam.Effect.ALLOW,
      principals: [
        new aws_iam.CanonicalUserPrincipal(
          originAccessIdentity.cloudFrontOriginAccessIdentityS3CanonicalUserId,
        ),
      ],
      resources: [`${webBucket.bucketArn}/*`],
    });

    webBucket.addToResourcePolicy(webSiteBucketPolicyStatement);

    const webDistribution = new aws_cloudfront.Distribution(
      this,
      "WebDistribution",
      {
        defaultRootObject: "index.html",
        errorResponses: [
          {
            ttl: Duration.seconds(300),
            httpStatus: 403,
            responseHttpStatus: 200,
            responsePagePath: "/index.html",
          },
          {
            ttl: Duration.seconds(300),
            httpStatus: 404,
            responseHttpStatus: 200,
            responsePagePath: "/index.html",
          },
        ],
        defaultBehavior: {
          allowedMethods: aws_cloudfront.AllowedMethods.ALLOW_GET_HEAD,
          cachedMethods: aws_cloudfront.CachedMethods.CACHE_GET_HEAD,
          cachePolicy: aws_cloudfront.CachePolicy.CACHING_OPTIMIZED,
          viewerProtocolPolicy:
            aws_cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
          origin: new aws_cloudfront_origins.S3Origin(webBucket, {
            originAccessIdentity,
          }),
          responseHeadersPolicy: new aws_cloudfront.ResponseHeadersPolicy(
            this,
            "WebResponseHeaderPolicy",
            {
              securityHeadersBehavior: {
                contentSecurityPolicy: {
                  contentSecurityPolicy: `${[
                    "default-src",
                    "'unsafe-inline'",
                    "'unsafe-eval'",
                    "'self'",
                    "data:", // https://stackoverflow.com/questions/18447970/content-security-policy-data-not-working-for-base64-images-in-chrome-28
                    "https://*.line.me",
                    "https://*.line-scdn.net",
                    "https://*.execute-api.ap-northeast-1.amazonaws.com",
                    `https://${props.config.apiDomainName}`,
                    "https://*.googletagmanager.com",
                    "https://*.google-analytics.com",
                    "https://www.google.com",
                    "https://www.google.co.jp",
                    "https://*.doubleclick.net",
                    "https://*.googleadservices.com",
                    "https://classmethod.jpfxi",
                    "https://fonts.googleapis.com",
                    "https://fonts.gstatic.com",
                  ].join(" ")};`,
                  override: true,
                },
                contentTypeOptions: { override: true },
                frameOptions: {
                  frameOption: aws_cloudfront.HeadersFrameOption.DENY,
                  override: true,
                },
                referrerPolicy: {
                  referrerPolicy:
                    aws_cloudfront.HeadersReferrerPolicy.SAME_ORIGIN,
                  override: true,
                },
                strictTransportSecurity: {
                  accessControlMaxAge: Duration.seconds(63072000),
                  includeSubdomains: true,
                  preload: true,
                  override: true,
                },
                xssProtection: {
                  protection: true,
                  modeBlock: true,
                  override: true,
                },
              },
            },
          ),
        },
        priceClass: aws_cloudfront.PriceClass.PRICE_CLASS_ALL,
        certificate: aws_certificatemanager.Certificate.fromCertificateArn(
          this,
          "WebCustomDomainCertificate",
          props.config.webCertificateArn,
        ),
        domainNames: [props.config.webDomainName],
      },
    );

    const webDeploySources = [
      aws_s3_deployment.Source.data(
        "/error.html",
        "<html><body><h1>Error!!!!!!!!!!!!!</h1></body></html>",
      ),
    ];

    const webDeployAssetPath = resolve(__dirname, "../../../web/dist");
    if (existsSync(webDeployAssetPath)) {
      webDeploySources.push(aws_s3_deployment.Source.asset(webDeployAssetPath));
    }

    new aws_s3_deployment.BucketDeployment(this, "WebDeploy", {
      sources: webDeploySources,
      destinationBucket: webBucket,
      distribution: webDistribution,
      distributionPaths: ["/*"],
    });

    /**
     * MEMO: 実プロジェクトで利用時にコメントアウトを外す
     */
    const appHostedZone = aws_route53.HostedZone.fromHostedZoneAttributes(
      this,
      "HostedZone",
      {
        zoneName: props.config.webDomainName,
        hostedZoneId: props.config.hostedZoneId,
      },
    );

    new aws_route53.ARecord(this, "WebDistributionAliasRecord", {
      target: aws_route53.RecordTarget.fromAlias(
        new aws_route53_targets.CloudFrontTarget(webDistribution),
      ),
      zone: appHostedZone,
    });
  }
}
