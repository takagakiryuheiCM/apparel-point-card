import { MembersNumber } from "./members-number";
import { ConflictError, InternalServerError } from "@/util/error-util";

export class AlreadyUsedMembersNumberError extends ConflictError {
  override name = "AlreadyUsedMembersNumberError";
  override message = "既に使用されているメンバーズナンバーです";
}

// 未使用のメンバーズナンバーが見つからないのはシステムとして前提が崩れているため、インターナルサーバーエラーとして扱う
export class NotFoundUnusedMembersNumberError extends InternalServerError {
  override name = "NotFoundUnusedMembersNumberError";
  override message = "未使用のメンバーズナンバーが見つかりません";
}

export type MembersNumberRepository = {
  /**
   * メンバーズナンバーを払い出します。
   * @returns 発行されたメンバーズナンバー
   */
  issue(): Promise<MembersNumber>;
};
