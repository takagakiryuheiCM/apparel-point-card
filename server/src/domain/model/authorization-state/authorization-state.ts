import { addDate } from "@/util/date-util";
import { InvalidError } from "@/util/error-util";
import { generateRandomString } from "@/util/random-string";

/**
 * 認可状態
 */
export type AuthorizationStateProps = {
  memberId: string;
  authorizationState: string;
  authorizationStateExpiredAt: Date;
};

export type GenerateAuthorizationStateProps = {
  memberId: string;
  currentDate: Date;
};

/** 認可状態が作成されてから有効な期間（分）*/
const AUTHORIZATION_STATE_VALID_PERIOD_MINUTES = 5;

export class InvalidStateError extends InvalidError {
  override name = "InvalidStateError";
  override message = "認可状態が無効です";
}

export class AuthorizationState {
  /**
   * 会員ID
   *
   * @example 'Ub89fd0cfa747bf4f897980373b63c59a'
   */
  readonly memberId: string;

  /**
   * 認可試行ごとに固有の値、一時的に利用される
   *
   * @example '3000021447577'
   */
  readonly authorizationState: string;

  /**
   * `authorizationState`の有効な期限
   */
  readonly authorizationStateExpiredAt: Date;

  constructor({
    memberId,
    authorizationState,
    authorizationStateExpiredAt,
  }: AuthorizationStateProps) {
    this.memberId = memberId;
    this.authorizationState = authorizationState;
    this.authorizationStateExpiredAt = authorizationStateExpiredAt;
  }

  static generate({ memberId, currentDate }: GenerateAuthorizationStateProps) {
    return new AuthorizationState({
      memberId,
      authorizationState: generateRandomString(20),
      authorizationStateExpiredAt: addDate({
        date: currentDate,
        value: AUTHORIZATION_STATE_VALID_PERIOD_MINUTES,
        unit: "minute",
      }),
    });
  }

  /**
   * 与えられた`state`をもとに有効かチェックする。
   * 無効であればエラーを投げ、有効であれば期限切れの状態に変化させる
   */
  checkIsValidAndDisable({
    currentDate,
    state,
  }: {
    currentDate: Date;
    state: string;
  }) {
    if (
      this.authorizationState !== state ||
      this.authorizationStateExpiredAt < currentDate
    ) {
      throw new InvalidStateError();
    }

    return new AuthorizationState({
      ...this,
      authorizationStateExpiredAt: currentDate,
    });
  }
}
