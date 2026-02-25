import { type Config } from "./config-type";

export const config: Config = {
  /**
   * CORS
   */
  allowOrigins: [
    "https://localhost:3000",
    "https://retail-asset.classmethod.info",
  ],

  /**
   * OAuth2 クライアントの設定
   */
  oauth2RedirectUri: "https://retail-asset.classmethod.info/member/integrate",
  oauth2AuthorizationEndpointUrl: "https://github.com/login/oauth/authorize",
  oauth2TokenEndpointUrl: "https://github.com/login/oauth/access_token",

  /**
   * LIFF アプリの設定
   */
  isLineAuthClientDummied: false,
  lineChannelIds: ["2004344687"],

  /**
   * リソース名
   */
  membersNumberTableName: "MembersNumber",
  memberTableName: "Member",
  analyzableMemberBucketName: "membership-card-analyzable-member",
  wafLogBucketName: "aws-waf-logs-bucket-membership-card-api",
  webBucketName: "membership-card-web",

  /**
   * 接続先
   */
  memberSystemApiUrl: "https://httpstat.us/",

  /**
   * カスタムドメイン設定
   */
  webCertificateArn:
    "arn:aws:acm:us-east-1:528715375628:certificate/7e9b479b-b599-4e03-be58-4db9bc92766e",
  apiCertificateArn: "arn:aws:acm:ap-northeast-1:528715375628:certificate/xxxx",
  webDomainName: "retail-asset.classmethod.info",
  apiDomainName: "api.dev.membership-card.com",
  mailFromDomainName: "mail.retail-asset.classmethod.info",
  // cSpell:disable-next-line
  hostedZoneId: "Z0790122D8FFCW9GARFK",

  /**
   * エラー通知先
   */
  slackWorkspaceId: "T03SX1NSF",
  budgetsAlertSlackChannelId: "C06R3G4J8CV",
  // cSpell:disable-next-line
  errorSlackChannelId: "C06QRSAG22K",
  // cSpell:disable-next-line
  wafBlockSlackChannelId: "C06RK3K9A57",

  /**
   * その他
   */
  stageName: "DEV",
  logLevel: "DEBUG",
  repositoryName: "classmethod-internal/mach-membership-card-template",
  openApiFileName: "membership-card.openapi.yaml",
  serviceName: "membership-card",
};
