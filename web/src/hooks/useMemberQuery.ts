import useSWR from "swr";
import type { SWRConfiguration } from "swr";
import urlJoin from "url-join";
import { useLiff } from "./useLiff";
import { config } from "@/config";
import type { MemberResponse } from "@/generated/api/@types";
import { responseToApiError } from "@/utils/errors";

type UseMemberQueryOptions = {
  suspense?: boolean;
};

export const useMemberQuery = (options?: UseMemberQueryOptions) => {
  const { idToken } = useLiff();

  const swrConfig: SWRConfiguration = {
    suspense: options?.suspense ?? true,
  };

  return useSWR(
    urlJoin(config.apiUrl, "/members/me"),
    async (url: string) => {
      const res = await fetch(url, {
        method: "GET",
        headers: {
          ...(idToken != null ? { Authorization: `Bearer ${idToken}` } : {}),
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        if (res.status === 404) {
          return null;
        }
        throw responseToApiError(res, "GET /members/me");
      }

      const responseBody = (await res.json()) as MemberResponse;

      return responseBody;
    },
    swrConfig,
  );
};
