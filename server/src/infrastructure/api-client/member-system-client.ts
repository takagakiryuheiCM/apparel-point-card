import { z } from "zod";
import { Genders } from "@/domain/model/member/member";
import {
  FetchOfficialMemberDataParams,
  FetchOfficialMemberDataResponse,
  FetchOfficialMemberPointParams,
  FetchOfficialMemberPointResponse,
  FetchTemporaryMemberPointParams,
  FetchTemporaryMemberPointResponse,
  IntegrateMemberParams,
  IntegrateMemberResponse,
  MemberSystemClient,
  RegisterMemberParams,
  RegisterMemberResponse,
  UpdateMemberParams,
  UpdateMemberResponse,
} from "@/domain/support/api-client/member-system-client";
import { InternalServerError } from "@/util/error-util";

const registerMemberResponseSchema = z.object({
  customerCode: z.string(),
});
const integrateMemberResponseSchema = z.object({
  customerCode: z.string(),
  membersNumber: z.string(),
});

export class MemberSystemClientImpl implements MemberSystemClient {
  readonly #memberSystemApiUrl: string;
  // @ts-expect-error 今後のissueで利用予定
  readonly #memberSystemApiKey: string;

  constructor({
    memberSystemApiUrl,
    memberSystemApiKey,
  }: {
    memberSystemApiUrl: string;
    memberSystemApiKey: string;
  }) {
    this.#memberSystemApiUrl = memberSystemApiUrl;
    this.#memberSystemApiKey = memberSystemApiKey;
  }
  fetchTemporaryMemberPoint(
    _: FetchTemporaryMemberPointParams,
  ): Promise<FetchTemporaryMemberPointResponse> {
    throw new Error("Method not implemented.");
  }
  fetchOfficialMemberPoint(
    _: FetchOfficialMemberPointParams,
  ): Promise<FetchOfficialMemberPointResponse> {
    throw new Error("Method not implemented.");
  }

  async registerMember(
    params: RegisterMemberParams,
  ): Promise<RegisterMemberResponse> {
    const requestBody = params;

    const response = await fetch(`${this.#memberSystemApiUrl}/201`, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const responseBody = registerMemberResponseSchema.parse(
      // FIXME: 直接値を指定してモックするが本実装時に差し替える必要あり
      // await response.json(),
      {
        customerCode: "newCustomerCode",
      },
    );

    // FIXME: 外部APIの仕様通りに、レスポンスステータスコードのチェックを追加する
    if (!response.ok) {
      throw new InternalServerError(undefined, {
        cause: {
          requestBody,
          statusCode: response.status,
          body: responseBody,
        },
      });
    }

    return {
      newCustomerCode: responseBody["customerCode"],
    };
  }

  async updateMember(
    params: UpdateMemberParams,
  ): Promise<UpdateMemberResponse> {
    const requestBody = params;

    const response = await fetch(`${this.#memberSystemApiUrl}/200`, {
      method: "PATCH",
      headers: {
        Accept: "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    // FIXME: 外部APIの仕様通りに、レスポンスステータスコードのチェックを追加する
    if (!response.ok) {
      throw new InternalServerError(undefined, {
        cause: {
          requestBody,
          statusCode: response.status,
        },
      });
    }

    return;
  }

  async integrateMember({
    accessToken: accessToken,
    membersNumber,
  }: IntegrateMemberParams): Promise<IntegrateMemberResponse> {
    const requestBody = {
      membersNumber,
    };
    const response = await fetch(`${this.#memberSystemApiUrl}/201`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    const responseBody = integrateMemberResponseSchema.parse(
      // FIXME: 直接値を指定してモックするが本実装時に差し替える必要あり
      // await response.json()
      {
        customerCode: "newCustomerCode",
        membersNumber: "978020137962",
      },
    );

    // FIXME: 外部APIの仕様通りに、レスポンスステータスコードのチェックを追加する
    if (!response.ok) {
      throw new InternalServerError(undefined, {
        cause: {
          requestBody,
          statusCode: response.status,
          body: responseBody,
        },
      });
    }

    return {
      newCustomerCode: responseBody["customerCode"],
      newMembersNumber: responseBody["membersNumber"],
    };
  }

  async fetchOfficialMemberData(
    _: FetchOfficialMemberDataParams,
  ): Promise<FetchOfficialMemberDataResponse> {
    // TODO 実案件で利用する際はAPIの呼び出しに何かしら認証情報が必要になるはずなので、案件の要件に合わせて調整する
    const response = await fetch(`${this.#memberSystemApiUrl}/200`, {
      headers: {
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new InternalServerError(undefined, {
        cause: {
          statusCode: response.status,
          body: await response.json(),
        },
      });
    }

    return new Promise((resolve) =>
      resolve({
        name: "本会員 太郎",
        email: "official-member@example.com",
        phoneNumber: "09012345678",
        gender: Genders.MALE,
        birthDate: "1990-01-01",
        familyName: "山田",
        givenName: "太郎",
        familyNameKana: "ヤマダ",
        givenNameKana: "タロウ",
        postalCode: "1234567",
        pref: "北海道",
        city: "札幌市",
        address: "１番 テストマンション９９９号室",
      }),
    );
  }
}
