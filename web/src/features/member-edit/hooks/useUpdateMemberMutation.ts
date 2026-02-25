import useSWRMutation from "swr/mutation";
import urlJoin from "url-join";
import { useLiff } from "../../../hooks/useLiff";
import { config } from "@/config";
import type { UpdateOfficialMemberParams } from "@/generated/api/@types";
import { LineAuthenticationError, responseToApiError } from "@/utils/errors";

export const useUpdateMemberMutation = () => {
  const { idToken } = useLiff();
  return useSWRMutation(
    urlJoin(config.apiUrl, "/members/me"),
    async (url: string, { arg }: { arg: UpdateOfficialMemberParams }) => {
      if (idToken === undefined) {
        throw new LineAuthenticationError({
          code: "LIFF_ID_TOKEN_UNDEFINED_IN_UPDATE_MEMBER",
        });
      }
      const res = await fetch(url, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(arg),
      });

      if (res.ok) return null;

      throw responseToApiError(res, "PATCH /members/me");
    },
  );
};
