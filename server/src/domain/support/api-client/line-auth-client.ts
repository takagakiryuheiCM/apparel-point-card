import { AuthenticationError, InternalServerError } from "@/util/error-util";

/**
 * Authorizationヘッダーがないエラー
 */
export class NoAuthorizationHeaderError extends AuthenticationError {
  override name = "NoAuthorizationHeaderError" as const;
}

/**
 * Authorizationトークンが不正なエラー
 */
export class InvalidAuthorizationHeaderError extends AuthenticationError {
  override name = "InvalidAuthorizationHeaderError" as const;
}

/**
 * Authorizationトークンの検証エラー
 */
export class FailedVerifyIdTokenError extends AuthenticationError {
  override name = "FailedVerifyIdTokenError" as const;
}

/**
 * Authorizationトークンの検証中に発生する予期せぬエラー
 */
export class UnexpectedVerifyIdTokenError extends InternalServerError {
  override name = "UnexpectedVerifyIdTokenError" as const;
}

export type VerifyErrorResponse = {
  error: string;
  error_description: string;
};

export type DecodedIdToken = {
  iss: string;
  /** LINEユーザID */
  sub: string;
  aud: string;
  exp: number;
  iat: number;
  nonce: string;
  amr: ReadonlyArray<string>;
  name: string;
  picture: string;
  email: string;
};

export type VerifyIdTokenParams = {
  idToken: string;
  lineChannelId: string;
};

/**
 * LINEログインAPIのクライアント
 */
export type LineAuthClient = {
  /**
   * IDトークンを検証する
   *
   * @see https://developers.line.biz/ja/reference/line-login/#verify-id-token
   */
  verifyIdToken: (params: VerifyIdTokenParams) => Promise<DecodedIdToken>;
};
