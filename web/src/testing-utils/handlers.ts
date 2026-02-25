import { http as caller, delay, HttpHandler, HttpResponse } from "msw";
import urlJoin from "url-join";
import { config } from "@/config";
import type {
  AuthorizationUrlResponse,
  OfficialMemberResponse,
  TemporaryMemberResponse,
} from "@/generated/api/@types";

/**
 *  GET:/members/me のハンドラー
 */
export const handlersGetMembersMe = {
  success: {
    temporary: caller.get(urlJoin(config.apiUrl, "/members/me"), async () => {
      await delay();
      return HttpResponse.json({
        id: "Uf6a01ca0af8593f8886492aef91a7b8d",
        status: "TEMPORARY",
        point: 100,
        membersNumber: "3000021447577",
      } satisfies TemporaryMemberResponse);
    }),
    official: caller.get(urlJoin(config.apiUrl, "/members/me"), async () => {
      await delay();
      return HttpResponse.json({
        id: "Uf6a01ca0af8593f8886492aef91a7b8d",
        status: "OFFICIAL",
        point: 100,
        membersNumber: "3000021447577",
        email: "example@example.com",
        familyName: "山田",
        givenName: "太郎",
        familyNameKana: "ヤマダ",
        givenNameKana: "タロウ",
        postalCode: "1008111",
        pref: "東京都",
        city: "千代田区",
        address: "千代田1-1",
        phoneNumber: "1234567890",
        birthDate: "1990-01-01",
        gender: "MALE",
      } satisfies OfficialMemberResponse);
    }),
  },
  error: {
    notFound: caller.get(urlJoin(config.apiUrl, "/members/me"), async () => {
      await delay();
      return new HttpResponse(null, { status: 404 });
    }),
    internalServerError: caller.get(
      urlJoin(config.apiUrl, "/members/me"),
      async () => {
        await delay();
        return new HttpResponse(null, { status: 500 });
      },
    ),
  },
};

/**
 * POST:/members のハンドラー
 */
export const handlersPostMembers = {
  success: caller.post(urlJoin(config.apiUrl, "/members"), async () => {
    await delay();
    return HttpResponse.json({
      id: "Uf6a01ca0af8593f8886492aef91a7b8d",
      status: "TEMPORARY",
      point: 100,
      membersNumber: "3000021447577",
    } satisfies TemporaryMemberResponse);
  }),
  error: {
    lineAuthenticationError: caller.post(
      urlJoin(config.apiUrl, "/members"),
      async () => {
        await delay();
        return new HttpResponse(null, { status: 401 });
      },
    ),
  },
};

/**
 * POST:/authorization-url のハンドラー
 */
export const handlersPostAuthorizationUrl = {
  success: caller.post(
    urlJoin(config.apiUrl, "/authorization-url"),
    async () => {
      await delay();
      return HttpResponse.json({
        authorizationUrl: "/member/integrate?code=aaa&state=bbb",
      } satisfies AuthorizationUrlResponse);
    },
  ),
};

/**
 * POST:/members/me/integrate のハンドラー
 */
export const handlersPostMembersMeIntegrate = {
  success: caller.post(
    urlJoin(config.apiUrl, "/members/me/integrate"),
    async () => {
      await delay();
      return HttpResponse.json({});
    },
  ),
  invalidParameterError: caller.post(
    urlJoin(config.apiUrl, "/members/me/integrate"),
    async () => {
      await delay();
      return new HttpResponse(null, { status: 400 });
    },
  ),
  internalServerError: caller.post(
    urlJoin(config.apiUrl, "/members/me/integrate"),
    async () => {
      await delay();
      return new HttpResponse(null, { status: 500 });
    },
  ),
};

/**
 * POST:/members/me/definitive-registration のハンドラー
 */
export const handlersPostMembersMeDefinitiveRegistration = {
  success: caller.post(
    urlJoin(config.apiUrl, "/members/me/definitive-registration"),
    async () => {
      await delay();
      return HttpResponse.json({});
    },
  ),
  memberNotFoundError: caller.post(
    urlJoin(config.apiUrl, "/members/me/definitive-registration"),
    async () => {
      await delay();
      return HttpResponse.json(
        {
          error: "MeNotFoundError",
          message: "Memberが存在しません",
        },
        { status: 400 },
      );
    },
  ),
  alreadyOfficialMemberError: caller.post(
    urlJoin(config.apiUrl, "/members/me/definitive-registration"),
    async () => {
      await delay();
      return HttpResponse.json(
        {
          error: "AlreadyOfficialMemberError",
          message: "すでに本会員であるため、本会員登録処理ができません",
        },
        { status: 400 },
      );
    },
  ),
  badRequestError: caller.post(
    urlJoin(config.apiUrl, "/members/me/definitive-registration"),
    async () => {
      await delay();
      return new HttpResponse(null, { status: 400 });
    },
  ),
  internalServerError: caller.post(
    urlJoin(config.apiUrl, "/members/me/definitive-registration"),
    async () => {
      await delay();
      return new HttpResponse(null, { status: 500 });
    },
  ),
};

/**
 * PATCH:/members/me のハンドラー
 */
export const handlersPatchMembersMe = {
  success: caller.patch(urlJoin(config.apiUrl, "/members/me"), async () => {
    await delay();
    return HttpResponse.json({});
  }),
  internalServerError: caller.post(
    urlJoin(config.apiUrl, "/members/me"),
    async () => {
      await delay();
      return new HttpResponse(null, { status: 500 });
    },
  ),
};

/**
 * ベースとなるmswのハンドラー一覧
 * 基本的には各APIごとに正常系を列挙しておく
 */
export const baseHandlers: HttpHandler[] = [
  handlersGetMembersMe.error.notFound,
  handlersPostMembers.success,
  handlersPostAuthorizationUrl.success,
  handlersPostMembersMeIntegrate.success,
  handlersPostMembersMeDefinitiveRegistration.success,
  handlersPatchMembersMe.success,
];
