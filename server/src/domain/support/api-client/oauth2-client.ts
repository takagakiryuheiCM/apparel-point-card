export type GetAuthorizationUrlParams = {
  state: string;
};

export type GetAuthorizationUrlResponse = string;

export type FetchAccessTokenParams = {
  code: string;
};

export type FetchAccessTokenResponse = {
  accessToken: string;
};

/**
 * OAuth2.0のクライアント
 */
export type OAuth2Client = {
  getAuthorizationUrl: ({
    state,
  }: GetAuthorizationUrlParams) => GetAuthorizationUrlResponse;

  fetchAccessToken: ({
    code,
  }: FetchAccessTokenParams) => Promise<FetchAccessTokenResponse>;
};
