import { AuthorizationState, InvalidStateError } from "./authorization-state";
import { getDummyLineUserId } from "@/util/testing-util/dummy-data";

const DUMMY_MEMBER_ID = getDummyLineUserId();

describe("AuthorizationState(認可状態)", () => {
  const authorizationState = AuthorizationState.generate({
    memberId: DUMMY_MEMBER_ID,
    currentDate: new Date("2021-01-01T00:00:00.000Z"),
  });

  test("[正常系]有効期限が5分後に設定されていること", () => {
    expect(authorizationState.authorizationStateExpiredAt).toEqual(
      new Date("2021-01-01T00:05:00.000Z"),
    );
  });

  test("[正常系]`authorizationState`がランダムな文字になっており、生成するごとに変化すること", () => {
    expect(authorizationState.authorizationState).toEqual(expect.any(String));
    const newAuthorizationState = AuthorizationState.generate({
      memberId: DUMMY_MEMBER_ID,
      currentDate: new Date("2021-01-01T00:00:00.000Z"),
    });
    expect(authorizationState.authorizationState).not.toEqual(
      newAuthorizationState.authorizationState,
    );
  });

  test("[正常系]`authorizationState`がランダムな文字になっていること", () => {
    const newAuthorizationState = AuthorizationState.generate({
      memberId: DUMMY_MEMBER_ID,
      currentDate: new Date("2021-01-01T00:00:00.000Z"),
    });
    expect(authorizationState.authorizationState).toEqual(expect.any(String));
    expect(authorizationState.authorizationState).not.toEqual(
      newAuthorizationState.authorizationState,
    );
  });

  test("[正常系]認証状態をチェックすると、有効な場合は期限切れの状態に変化すること", () => {
    const currentDate = new Date("1999-01-01T00:05:00.000Z");
    const expiredAuthorizationState = authorizationState.checkIsValidAndDisable(
      { currentDate, state: authorizationState.authorizationState },
    );
    expect(
      expiredAuthorizationState.authorizationStateExpiredAt,
    ).greaterThanOrEqual(currentDate);
  });

  test("[異常系]認証状態をチェックすると、`state`が一致しない場合はエラーが発生すること", () => {
    const currentDate = new Date("1999-01-01T00:05:00.000Z");

    expect(() =>
      authorizationState.checkIsValidAndDisable({
        currentDate,
        state: "invalidState",
      }),
    ).toThrowError(InvalidStateError);
  });

  test("[異常系]認証状態をチェックすると、期限切れの場合はエラーが発生すること", () => {
    const currentDate = new Date("2024-01-01T00:05:00.000Z");

    expect(() => {
      authorizationState.checkIsValidAndDisable({
        currentDate,
        state: authorizationState.authorizationState,
      });
    }).toThrowError(InvalidStateError);
  });
});
