import {
  type LineAuthClient,
  type VerifyIdTokenParams,
  type DecodedIdToken,
  FailedVerifyIdTokenError,
  UnexpectedVerifyIdTokenError,
  VerifyErrorResponse,
} from "@/domain/support/api-client/line-auth-client";
import { fetch } from "@/util/fetch-util";

export class LineAuthClientImpl implements LineAuthClient {
  readonly #apiUrl: string;

  constructor({ apiUrl }: { apiUrl?: string }) {
    this.#apiUrl = apiUrl ?? "https://api.line.me/oauth2/v2.1/verify";
  }

  async verifyIdToken({
    idToken,
    lineChannelId,
  }: VerifyIdTokenParams): Promise<DecodedIdToken> {
    const response = await fetch(this.#apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: `id_token=${idToken}&client_id=${lineChannelId}`,
    });
    if (!response.ok) {
      const errorObj = (await response.json()) as VerifyErrorResponse;
      // @see https://developers.line.biz/ja/reference/line-login/#verify-id-token-error-response
      if (errorObj.error === "invalid_request") {
        throw new FailedVerifyIdTokenError(JSON.stringify(errorObj));
      }
      throw new UnexpectedVerifyIdTokenError(JSON.stringify(errorObj));
    }

    const responseBody = (await response.json()) as DecodedIdToken;
    return responseBody;
  }
}
