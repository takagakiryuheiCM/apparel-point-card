import { z } from "zod";
import {
  FetchAccessTokenParams,
  FetchAccessTokenResponse,
  GetAuthorizationUrlParams,
  GetAuthorizationUrlResponse,
  OAuth2Client,
} from "@/domain/support/api-client/oauth2-client";
import { DataIntegrityError, InternalServerError } from "@/util/error-util";
import { fetch } from "@/util/fetch-util";

const fetchAccessTokenResponseSchema = z.object({
  access_token: z.string().min(1),
});

export class OAuth2ClientImpl implements OAuth2Client {
  readonly #oauth2ClientId: string;
  readonly #redirectUri: string;
  readonly #oauth2ClientSecret: string;
  readonly #oauth2AuthorizationEndpointUrl: string;
  readonly #oauth2TokenEndpointUrl: string;

  constructor({
    oauth2ClientId,
    redirectUri,
    oauth2ClientSecret,
    oauth2AuthorizationEndpointUrl,
    oauth2TokenEndpointUrl,
  }: {
    oauth2ClientId: string;
    redirectUri: string;
    oauth2ClientSecret: string;
    oauth2AuthorizationEndpointUrl: string;
    oauth2TokenEndpointUrl: string;
  }) {
    this.#oauth2ClientId = oauth2ClientId;
    this.#redirectUri = redirectUri;
    this.#oauth2ClientSecret = oauth2ClientSecret;
    this.#oauth2AuthorizationEndpointUrl = oauth2AuthorizationEndpointUrl;
    this.#oauth2TokenEndpointUrl = oauth2TokenEndpointUrl;
  }
  getAuthorizationUrl({
    state,
  }: GetAuthorizationUrlParams): GetAuthorizationUrlResponse {
    const params = new URLSearchParams({
      client_id: this.#oauth2ClientId,
      redirect_uri: this.#redirectUri,
      state: state,
      scope: "",
    });

    return `${this.#oauth2AuthorizationEndpointUrl}?${params.toString()}`;
  }

  async fetchAccessToken({
    code,
  }: FetchAccessTokenParams): Promise<FetchAccessTokenResponse> {
    const response = await fetch(this.#oauth2TokenEndpointUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        client_id: this.#oauth2ClientId,
        client_secret: this.#oauth2ClientSecret,
        code,
        redirect_uri: this.#redirectUri,
      }).toString(),
    });

    const responseBody = (await response.json()) as Record<string, unknown>;

    if (!response.ok || "error" in responseBody) {
      throw new InternalServerError(undefined, {
        cause: {
          statusCode: response.status,
          body: responseBody,
        },
      });
    }

    const parsedResult = fetchAccessTokenResponseSchema.safeParse(responseBody);
    if (parsedResult.success === false) {
      throw new DataIntegrityError(
        "アクセストークン取得時のレスポンスボディが不整合なデータになっています",
        {
          cause: {
            responseBody,
          },
        },
      );
    }

    return {
      accessToken: parsedResult.data.access_token,
    };
  }
}
