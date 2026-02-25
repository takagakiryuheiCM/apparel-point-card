import { Gender } from "@/domain/model/member/member";
import {
  RegisterOfficialMemberParams,
  UpdateOfficialMemberParams,
} from "@/generated/api/@types";

/**
 * 会員システムAPIの入力エラー
 */
export class MemberSystemApiInputError extends Error {
  override name = "MemberSystemApiInputError" as const;
}

/**
 * 会員システムAPIの会員未登録エラー
 */
export class MemberSystemApiMemberNotRegisteredError extends Error {
  override name = "MemberSystemApiMemberNotRegisteredError" as const;
}

/**
 * 会員システムAPIで指定されたメンバーズナンバーが不正なラー
 */
export class MemberSystemApiInvalidMembersNumberError extends Error {
  override name = "MemberSystemApiInvalidMembersNumberError" as const;
}

/**
 * 会員システムAPIの会員登録済みエラー
 */
export class MemberSystemApiMemberAlreadyRegisteredError extends Error {
  override name = "MemberSystemApiMemberAlreadyRegisteredError" as const;

  override message = "既に使用されているメールアドレスです" as const;
}

/**
 * 会員システムAPIの認証エラー
 */
export class MemberSystemApiAuthError extends Error {
  override name = "MemberSystemApiAuthError" as const;

  override message = "会員システム側で認証エラーが発生しました" as const;
}

/**
 * 会員システムAPIのログインエラー
 */
export class MemberSystemApiLoginError extends Error {
  override name = "MemberSystemApiLoginError" as const;

  override message = "会員システム側でログインエラーが発生しました" as const;
}

/**
 * 会員システムAPIのシステムエラー
 */
export class MemberSystemApiSystemError extends Error {
  override name = "MemberSystemApiSystemError" as const;
}

/**
 * 会員システムAPIの予期せぬエラー
 */
export class MemberSystemApiUnexpectedError extends Error {
  override name = "MemberSystemApiUnexpectedError" as const;
}

/**
 * 会員システムAPIのレスポンスが想定しているレスポンススキーマと異なるエラー
 */
export class MemberSystemApiUnexpectedResponseSchemaError extends Error {
  override name = "MemberSystemApiUnexpectedResponseSchemaError" as const;
}

export type FetchTemporaryMemberPointParams = {
  membersNumber: string;
  id: string;
};
export type FetchTemporaryMemberPointResponse = {
  point: number;
};

export type FetchOfficialMemberPointParams = {
  customerCode: string;
  token: string;
  id: string;
};
export type FetchOfficialMemberPointResponse = {
  point: number;
  membersNumber: string;
};

export type RegisterMemberParams = RegisterOfficialMemberParams & {
  memberId: string;
  membersNumber: string;
};
export type RegisterMemberResponse = {
  newCustomerCode: string;
};

export type UpdateMemberParams = UpdateOfficialMemberParams & {
  memberId: string;
  membersNumber: string;
};

export type UpdateMemberResponse = void;

export type IntegrateMemberParams = {
  accessToken: string;
  membersNumber: string;
};
export type IntegrateMemberResponse = {
  newCustomerCode: string;
  newMembersNumber: string;
};
export type FetchOfficialMemberDataParams = {
  customerCode: string;
};

export type FetchOfficialMemberDataResponse = {
  name: string;
  email: string;
  phoneNumber: string;
  gender: Gender;
  birthDate: string;
  familyName: string;
  givenName: string;
  familyNameKana: string;
  givenNameKana: string;
  postalCode: string;
  pref: string;
  city: string;
  address: string;
};

/**
 * 会員システムの APIのクライアント
 */
export type MemberSystemClient = {
  fetchTemporaryMemberPoint: (
    params: FetchTemporaryMemberPointParams,
  ) => Promise<FetchTemporaryMemberPointResponse>;

  fetchOfficialMemberPoint: (
    params: FetchOfficialMemberPointParams,
  ) => Promise<FetchOfficialMemberPointResponse>;

  registerMember: (
    params: RegisterMemberParams,
  ) => Promise<RegisterMemberResponse>;

  updateMember: (params: UpdateMemberParams) => Promise<UpdateMemberResponse>;

  integrateMember: (
    params: IntegrateMemberParams,
  ) => Promise<IntegrateMemberResponse>;

  fetchOfficialMemberData: (
    params: FetchOfficialMemberDataParams,
  ) => Promise<FetchOfficialMemberDataResponse>;
};
