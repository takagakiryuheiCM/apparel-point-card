/**
 * 網羅性チェックに用いるエラー
 * @see https://typescriptbook.jp/reference/statements/never#%E4%BE%8B%E5%A4%96%E3%81%AB%E3%82%88%E3%82%8B%E7%B6%B2%E7%BE%85%E6%80%A7%E3%83%81%E3%82%A7%E3%83%83%E3%82%AF
 */
export class ExhaustiveError extends Error {
  constructor(value: never, message = `Unsupported type: ${value}`) {
    super(message);
  }
}

/**
 * 各層で使うエラーの基底クラス
 *
 * このクラスを継承して、各層で使うエラーを定義します。
 * プレゼンター層ではこのエラークラスを元にハンドリングを行います。
 */
export class InvalidError extends Error {
  override name = "InvalidError";
  override message = "不正なリクエストが送信されました";
}

export class AuthenticationError extends Error {
  override name = "AuthorizationError";
  override message = "認証エラーが発生しました";
}

export class ForbiddenError extends Error {
  override name = "ForbiddenError";
  override message = "その操作は禁止されています";
}

export class NotFoundError extends Error {
  override name = "NotFoundError";
  override message = "対象のリソースが見つかりませんでした。";
}

export class ConflictError extends Error {
  override name = "ConflictError";
  override message = "他の操作と競合しました";
}

export class InternalServerError extends Error {
  override name = "InternalServerError";
  override message = "サーバーサイドエラーが発生しました";
}

/**
 * 共通で使うエラー
 */
export class DatabaseError extends InternalServerError {
  override name = "DatabaseError";
  override message = "データベースエラーが発生しました";
}

export class DataIntegrityError extends InternalServerError {
  override name = "InvalidError";
  override message = "データ整合性エラーが発生しました";
}

/**
 * 予期せぬエラーのメッセージ
 */
export const UNEXPECTED_ERROR_MESSAGE = "予期せぬエラーが発生しました";
