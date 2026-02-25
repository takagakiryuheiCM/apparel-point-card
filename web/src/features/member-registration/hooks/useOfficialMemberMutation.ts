import useSWRMutation from "swr/mutation";
import urlJoin from "url-join";
import { useLiff } from "../../../hooks/useLiff";
import { config } from "@/config";
import type { RegisterOfficialMemberParams } from "@/generated/api/@types";
import { responseToApiError } from "@/utils/errors";

// 会員情報情報が見つからない（仮会員、本会員含め)
export class MeNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MeNotFoundError";
  }
}

// すでに本会員登録済み
export class AlreadyOfficialMemberError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AlreadyOfficialMemberError";
  }
}

export const useOfficialMemberMutation = () => {
  const { idToken } = useLiff();
  return useSWRMutation(
    urlJoin(config.apiUrl, "/members/me/definitive-registration"),
    async (url: string, { arg }: { arg: RegisterOfficialMemberParams }) => {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          ...(idToken != null ? { Authorization: `Bearer ${idToken}` } : {}),
          "Content-Type": "application/json",
        },
        body: JSON.stringify(arg),
      });

      if (res.ok) return null;

      // API側のuseCaseで明示的に定義されてるされてるエラーが返却された場合に
      // それを明示的にハンドルして、入力画面上でエラーメッセージを表示する
      if (res.status === 400) {
        const body = (await res.json()) as { error: string; message: string };
        if (body.error === "MeNotFoundError") {
          throw new MeNotFoundError(body.message);
        }
        if (body.error === "AlreadyOfficialMemberError") {
          throw new AlreadyOfficialMemberError(body.message);
        }
      }

      throw responseToApiError(res, "POST /members/me/definitive-registration");
    },
  );
};
