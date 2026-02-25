import { AuthorizationState } from "./authorization-state";
import { getDummyLineUserId } from "@/util/testing-util/dummy-data";

export const authorizationStateDummyFrom = (
  props?: Partial<AuthorizationState>,
): AuthorizationState =>
  new AuthorizationState({
    memberId: getDummyLineUserId(),
    authorizationState: "a239fk4f31e31e13",
    authorizationStateExpiredAt: new Date("2024-01-01T00:00:00+09:00"),
    ...props,
  });
