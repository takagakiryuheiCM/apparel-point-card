export type Config = {
  /**
   * CORS
   */
  allowOrigins: string[]; // LINEミニアプリの許可するオリジン

  /**
   * OAuth2 クライアントの設定
   */
  oauth2RedirectUri: string; // OAuth2.0のリダイレクトURI
  oauth2AuthorizationEndpointUrl: string; //OAuth2.0の認可エンドポイント
  oauth2TokenEndpointUrl: string; //OAuth2.0のトークンエンドポイント

  /**
   * LIFF アプリの設定
   */
  isLineAuthClientDummied: boolean; // LINE認証クライアントをダミー化するかどうか
  lineChannelIds: string[]; // LINE認証時に許可するLINEチャネルID

  /**
   * リソース名
   */
  membersNumberTableName: string;
  memberTableName: string;
  analyzableMemberBucketName: string; // MEMO: S3バケット名の衝突を懸念する場合はリソース名にAWSアカウントIDを含める
  wafLogBucketName: string;
  webBucketName: string;

  /**
   * 接続先
   */
  memberSystemApiUrl: string; // 会員システムAPIのエンドポイント

  /**
   * カスタムドメイン設定
   */
  webCertificateArn: string; // LINEミニアプリのWeb用証明書のARN
  apiCertificateArn: string; // LINEミニアプリのAPI用証明書のARN
  webDomainName: string; // LINEミニアプリのWeb用カスタムドメイン名
  apiDomainName: string; // LINEミニアプリのAPI用カスタムドメイン名
  mailFromDomainName: string; // メール送信元のドメイン名（メールを使用する場合）
  hostedZoneId: string; // LINEミニアプリで使用するRoute53のホストゾーンID

  /**
   * エラー通知先
   */
  slackWorkspaceId: string; // 通知に使用するSlackワークスペースID
  budgetsAlertSlackChannelId: string; // 予算超過アラートを送信するSlackチャンネルID
  errorSlackChannelId: string; // エラーを送信するSlackチャンネルID
  wafBlockSlackChannelId: string; // WAFによるブロックを通知するSlackチャンネルID
  budgetsAlertEmailAddress?: string | undefined; // 予算超過アラートを送信するメールアドレス
  errorEmailAddress?: string | undefined; // エラーを送信するメールアドレス

  /**
   * その他
   */
  stageName: "DEV" | "STG" | "PRD"; // デプロイするステージ名
  logLevel: "DEBUG" | "INFO" | "WARN" | "ERROR";
  repositoryName: string; // GitHubリポジトリ名
  openApiFileName: string; // OpenAPIファイル名
  serviceName: string; // サービス名
};
