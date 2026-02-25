import useSWR from "swr";
import urlJoin from "url-join";
import { config } from "@/config";
import { useGtm } from "@/hooks/useGtm";
import { useLiff } from "@/hooks/useLiff";
import { useMemberQuery } from "@/hooks/useMemberQuery";
import { LineAuthenticationError, responseToApiError } from "@/utils/errors";

export const useMemberIntegrationMutation = ({
  code,
  state,
}: {
  code: string;
  state: string;
}) => {
  const { idToken } = useLiff();
  const { setUserId } = useGtm();
  const { mutate: mutateMember } = useMemberQuery({ suspense: false });

  return useSWR(
    urlJoin(config.apiUrl, "/members/me/integrate"),
    async (url: string) => {
      if (idToken === undefined) {
        throw new LineAuthenticationError({
          code: "LIFF_ID_TOKEN_UNDEFINED_IN_MEMBER_INTEGRATION_MUTATION",
        });
      }

      const res = await fetch(url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          state,
        }),
      });

      if (!res.ok) {
        throw responseToApiError(res, "POST /members/me:integrate");
      }

      // 会員情報を再取得してGTMのuserIdを更新
      const updatedMember = await mutateMember();
      if (
        updatedMember?.membersNumber != null &&
        updatedMember.membersNumber !== ""
      ) {
        setUserId(updatedMember.membersNumber);
      }

      return null;
    },
  );
};
