import {
  FetchAccessTokenParams,
  FetchAccessTokenResponse,
  GetAuthorizationUrlParams,
  GetAuthorizationUrlResponse,
  OAuth2Client,
} from "./oauth2-client";

/**
 * OAuth2.0のクライアントダミー
 */
export class OAuth2ClientDummy implements OAuth2Client {
  getAuthorizationUrl({
    state: _,
  }: GetAuthorizationUrlParams): GetAuthorizationUrlResponse {
    return "https://example.com/oauth2/authorize";
  }

  async fetchAccessToken({
    code,
  }: FetchAccessTokenParams): Promise<FetchAccessTokenResponse> {
    return {
      accessToken: code,
    };
  }
}
