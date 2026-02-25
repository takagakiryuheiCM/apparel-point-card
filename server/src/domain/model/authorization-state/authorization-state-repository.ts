import type { AuthorizationState } from "./authorization-state";

export type AuthorizationStateRepository = {
  /**
   * 会員IDに基づいて認可状態を検索します。
   * @param id 会員ID
   * @returns 検索された認可状態、見つからない場合はnullを返します。
   */
  findByMemberId(id: string): Promise<AuthorizationState | null>;
  /**
   * 認可状態を永続化します。
   * @param authorizationState 認可状態
   * @returns undefinedを返します。
   */
  save(authorizationState: AuthorizationState): Promise<undefined>;
};
