import useSWR from "swr";
import urlJoin from "url-join";
import { useLiff } from "./useLiff";
import { config } from "@/config";
import type { MemberResponse } from "@/generated/api/@types";
import { responseToApiError } from "@/utils/errors";

export const useTemporaryMemberMutation = () => {
  const { idToken } = useLiff();
  return useSWR(
    urlJoin(config.apiUrl, "/members"),
    async (url: string) => {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          ...(idToken != null ? { Authorization: `Bearer ${idToken}` } : {}),
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        throw responseToApiError(res, "POST /members");
      }

      const responseBody = (await res.json()) as MemberResponse;

      return responseBody;
    },
    { suspense: true },
  );
};
