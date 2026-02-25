import type {
  DecodedIdToken,
  LineAuthClient,
  VerifyIdTokenParams,
} from "./line-auth-client";

export const decodedIdTokenDummy: DecodedIdToken = {
  iss: "https://access.line.me",
  sub: "U1234567890abcdef1234567890abcdef",
  aud: "1234567890",
  exp: 1504169092,
  iat: 1504263657,
  nonce: "0987654asdf",
  amr: ["pwd"],
  name: "Taro Line",
  picture: "https://sample_line.me/aBcdefg123456",
  email: "taro.line@example.com",
};

/**
 * 負荷テスト用ダミークラス
 */
export class LineAuthClientDummyForLoadTesting implements LineAuthClient {
  /**
   * 受け取ったidTokenをそのままLINEユーザIDとして返す
   * つまりidTokenにはLINEユーザIDを渡すことになる
   *
   * LINEログインAPIの負荷を避けるために用意されている
   */
  verifyIdToken({ idToken }: VerifyIdTokenParams): Promise<DecodedIdToken> {
    if (!idToken.startsWith("Dummy")) {
      return Promise.reject(
        new Error("テスト用のLINEユーザIDは `Dummy` から始まる必要があります"),
      );
    }

    return Promise.resolve({ ...decodedIdTokenDummy, sub: idToken });
  }
}
