import urlJoin from "url-join";
import { config } from "@/config";
import type { AuthorizationUrlResponse } from "@/generated/api/@types";
import { useGtm } from "@/hooks/useGtm";
import { useLiff } from "@/hooks/useLiff";
import { LineAuthenticationError, responseToApiError } from "@/utils/errors";

export const useMemberIntegration = () => {
  const { idToken } = useLiff();
  const { sendAccountConversionEvent } = useGtm();

  const startMemberIntegration = async () => {
    if (idToken === undefined) {
      throw new LineAuthenticationError({
        code: "LIFF_ID_TOKEN_UNDEFINED_IN_START_MEMBER_INTEGRATION",
      });
    }
    const res = await fetch(urlJoin(config.apiUrl, "/authorization-url"), {
      method: "POST",
      headers: {
        Authorization: `Bearer ${idToken}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) {
      throw responseToApiError(res, "POST /authorization-url");
    }

    const responseBody = (await res.json()) as AuthorizationUrlResponse;

    sendAccountConversionEvent();
    window.location.href = responseBody.authorizationUrl;
  };
  return [{}, { startMemberIntegration }] as const;
};
