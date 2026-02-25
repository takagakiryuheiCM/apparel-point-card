import { retrieveIdToken } from "./handle-auth-middleware";
import {
  InvalidAuthorizationHeaderError,
  NoAuthorizationHeaderError,
} from "@/domain/support/api-client/line-auth-client";

describe("retrieveIdToken", () => {
  test("authorization が `Bearer ${IDトークン}` 形式の場合、retrieveIdToken はIDトークンを返す", () => {
    const retrieveIdTokenResult = retrieveIdToken("Bearer dummyIdToken");
    expect(retrieveIdTokenResult).toStrictEqual("dummyIdToken");
  });

  test("authorization が `bearer ${IDトークン}` 形式の場合、retrieveIdToken はIDトークンを返す", () => {
    const retrieveIdTokenResult = retrieveIdToken("bearer dummyIdToken");
    expect(retrieveIdTokenResult).toStrictEqual("dummyIdToken");
  });

  test("authorization が undefined の場合、retrieveIdToken はエラーを返す", () => {
    expect(() => retrieveIdToken(undefined)).toThrowError(
      new NoAuthorizationHeaderError(),
    );
  });

  test("authorization が空文字の場合、retrieveIdToken はエラーを返す", () => {
    expect(() => retrieveIdToken("")).toThrowError(
      new InvalidAuthorizationHeaderError(),
    );
  });

  test("authorization の形式が不適切な場合、retrieveIdToken はエラーを返す", () => {
    // cspell:disable-next-line
    expect(() => retrieveIdToken("Beare r dummyIdToken")).toThrowError(
      new InvalidAuthorizationHeaderError(),
    );
  });
});
