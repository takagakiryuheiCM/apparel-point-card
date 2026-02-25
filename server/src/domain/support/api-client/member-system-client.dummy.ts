import {
  FetchTemporaryMemberPointResponse,
  FetchOfficialMemberPointResponse,
  RegisterMemberResponse,
  IntegrateMemberResponse,
  MemberSystemClient,
  FetchOfficialMemberPointParams,
  FetchTemporaryMemberPointParams,
  IntegrateMemberParams,
  RegisterMemberParams,
  FetchOfficialMemberDataParams,
  FetchOfficialMemberDataResponse,
  UpdateMemberParams,
  UpdateMemberResponse,
} from "./member-system-client";
import { Genders } from "@/domain/model/member/member";

export class MemberSystemClientDummy implements MemberSystemClient {
  async fetchTemporaryMemberPoint(
    _: FetchTemporaryMemberPointParams,
  ): Promise<FetchTemporaryMemberPointResponse> {
    return {
      point: 777,
    };
  }
  async fetchOfficialMemberPoint(
    _: FetchOfficialMemberPointParams,
  ): Promise<FetchOfficialMemberPointResponse> {
    return {
      point: 200,
      membersNumber: "1234567890128",
    };
  }
  async registerMember(
    _: RegisterMemberParams,
  ): Promise<RegisterMemberResponse> {
    return {
      newCustomerCode: "239403",
    };
  }
  async updateMember(_: UpdateMemberParams): Promise<UpdateMemberResponse> {
    return;
  }

  async integrateMember(
    _: IntegrateMemberParams,
  ): Promise<IntegrateMemberResponse> {
    return {
      newMembersNumber: "978020137962",
      newCustomerCode: "newCustomerCode",
    };
  }

  async fetchOfficialMemberData(
    _: FetchOfficialMemberDataParams,
  ): Promise<FetchOfficialMemberDataResponse> {
    return {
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
    };
  }
}
