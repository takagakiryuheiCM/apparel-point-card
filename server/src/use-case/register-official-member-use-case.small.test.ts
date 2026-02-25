import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { mockClient } from "aws-sdk-client-mock";
import { Genders } from "@/domain/model/member/member";
import { MemberRepository } from "@/domain/model/member/member-repository";
import {
  officialMemberDummyFrom,
  temporaryMemberDummyFrom,
} from "@/domain/model/member/member.dummy";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import { MemberSystemClientDummy } from "@/domain/support/api-client/member-system-client.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";
import {
  RegisterOfficialMemberUseCaseImpl,
  MeNotFoundError,
  AlreadyOfficialMemberError,
  RegisterOfficialMemberUseCase,
} from "@/use-case/register-official-member-use-case";

const documentMockClient = mockClient(
  DynamoDBDocumentClient,
) as unknown as DynamoDBDocumentClient;

describe("RegisterOfficialMemberUseCaseのテスト", () => {
  let mockedMemberRepository: MemberRepository;
  let mockedMemberSystemClient: MemberSystemClient;
  let useCase: RegisterOfficialMemberUseCase;

  beforeEach(() => {
    mockedMemberRepository = new MemberRepositoryImpl({
      ddbDoc: documentMockClient,
      memberTableName: "dummy",
      logger: new LoggerDummy(),
    });
    mockedMemberSystemClient = new MemberSystemClientDummy();
    useCase = new RegisterOfficialMemberUseCaseImpl({
      memberRepository: mockedMemberRepository,
      memberSystemClient: mockedMemberSystemClient,
      logger: new LoggerDummy(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("[正常系]本会員登録を行う", async () => {
    // モック
    const memberId = "dummy";
    const temporaryMemberDummy = temporaryMemberDummyFrom({ id: memberId });
    mockedMemberRepository.findById = vi
      .fn()
      .mockResolvedValue(temporaryMemberDummy);
    mockedMemberSystemClient.registerMember = vi
      .fn()
      .mockResolvedValue({ newCustomerCode: "newCode" });
    mockedMemberRepository.save = vi.fn().mockResolvedValue(undefined);

    // 実行
    await useCase.execute({
      memberId,
      mailAddress: "example@example.com",
      password: "password",
      familyName: "山田",
      givenName: "太郎",
      familyNameKana: "ヤマダ",
      givenNameKana: "タロウ",
      postalCode: "1234567",
      pref: "北海道",
      city: "札幌市",
      address: "１番 テストマンション９９９号室",
      phoneNumber: "09012345678",
      birthDate: "2000-01-01",
      gender: Genders.MALE,
    });

    // 検証
    expect(mockedMemberRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "OFFICIAL",
        customerCode: "newCode",
      }),
    );
  });

  test("[異常系]仮会員が存在しない", async () => {
    // モック
    mockedMemberRepository.findById = vi.fn().mockResolvedValue(undefined);

    // 実行・検証
    await expect(
      useCase.execute({
        memberId: "dummy",
        mailAddress: "example@example.com",
        password: "password",
        familyName: "山田",
        givenName: "太郎",
        familyNameKana: "ヤマダ",
        givenNameKana: "タロウ",
        postalCode: "1234567",
        pref: "北海道",
        city: "札幌市",
        address: "１番 テストマンション９９９号室",
        phoneNumber: "09012345678",
        birthDate: "2000-01-01",
        gender: Genders.MALE,
      }),
    ).rejects.toThrowError(MeNotFoundError);
  });

  test("[異常系]既に本会員である", async () => {
    // モック
    const memberId = "dummy";
    const member = officialMemberDummyFrom({ id: memberId });
    mockedMemberRepository.findById = vi.fn().mockResolvedValue(member);

    // 実行・検証
    await expect(
      useCase.execute({
        memberId,
        mailAddress: "example@example.com",
        password: "password",
        familyName: "山田",
        givenName: "太郎",
        familyNameKana: "ヤマダ",
        givenNameKana: "タロウ",
        postalCode: "1234567",
        pref: "北海道",
        city: "札幌市",
        address: "１番 テストマンション９９９号室",
        phoneNumber: "09012345678",
        birthDate: "2000-01-01",
        gender: Genders.MALE,
      }),
    ).rejects.toThrowError(AlreadyOfficialMemberError);
  });
});
