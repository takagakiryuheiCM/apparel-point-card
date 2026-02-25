import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { mockClient } from "aws-sdk-client-mock";
import {
  UpdateMeNotFoundError,
  UpdateMeNotValidMemberError,
  UpdateOfficialMemberUseCase,
  UpdateOfficialMemberUseCaseImpl,
} from "./update-official-member-use-case";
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

const documentMockClient = mockClient(
  DynamoDBDocumentClient,
) as unknown as DynamoDBDocumentClient;

describe("本会員情報を更新するテスト", () => {
  let mockedMemberRepository: MemberRepository;
  let mockedMemberSystemClient: MemberSystemClient;
  let useCase: UpdateOfficialMemberUseCase;

  beforeEach(() => {
    mockedMemberRepository = new MemberRepositoryImpl({
      ddbDoc: documentMockClient,
      memberTableName: "dummy",
      logger: new LoggerDummy(),
    });

    mockedMemberSystemClient = new MemberSystemClientDummy();
    useCase = new UpdateOfficialMemberUseCaseImpl({
      memberRepository: mockedMemberRepository,
      memberSystemClient: mockedMemberSystemClient,
      logger: new LoggerDummy(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test.each([
    [
      {
        memberId: "dummyOfficialMemberId",
        mailAddress: "test.user@example.com",
      },
      {
        memberId: "dummyOfficialMemberId",
        mailAddress: "test.user@example.com",
      },
    ],
    [
      {
        memberId: "dummyOfficialMemberId",
        name: "クラスメソッド太郎",
      },
      {
        memberId: "dummyOfficialMemberId",
        name: "クラスメソッド太郎",
      },
    ],
    [
      {
        memberId: "dummyOfficialMemberId",
        phoneNumber: "09012345678",
      },
      {
        memberId: "dummyOfficialMemberId",
        phoneNumber: "09012345678",
      },
    ],
    [
      {
        memberId: "dummyOfficialMemberId",
        gender: Genders.MALE,
      },
      {
        memberId: "dummyOfficialMemberId",
        gender: Genders.MALE,
      },
    ],
    [
      {
        memberId: "dummyOfficialMemberId",
        gender: Genders.MALE,
        mailAddress: "test.user@example.com",
        name: "クラスメソッド太郎",
      },
      {
        memberId: "dummyOfficialMemberId",
        gender: Genders.MALE,
        mailAddress: "test.user@example.com",
        name: "クラスメソッド太郎",
      },
    ],
  ])("[正常系]会員情報を更新する(%s)", async (input, expected) => {
    const officialMemberDummy = officialMemberDummyFrom({
      id: "dummyOfficialMemberId",
    });
    mockedMemberRepository.findById = vi
      .fn()
      .mockResolvedValue(officialMemberDummy);
    mockedMemberSystemClient.updateMember = vi
      .fn()
      .mockResolvedValue(undefined);

    // 実行
    await useCase.execute(input);

    // 検証
    expect(mockedMemberSystemClient.updateMember).toHaveBeenCalledWith(
      expect.objectContaining(expected),
    );
  });

  test("[異常系]会員情報が存在しない", async () => {
    const noExistMemberDummy = temporaryMemberDummyFrom({
      id: "dummyOfficialMemberId",
    });
    mockedMemberRepository.findById = vi.fn().mockResolvedValue(undefined);
    mockedMemberSystemClient.updateMember = vi
      .fn()
      .mockResolvedValue(noExistMemberDummy);

    // UpdateMeNotFoundErrorがThrowされることを確認
    await expect(
      useCase.execute({
        memberId: noExistMemberDummy.id,
        mailAddress: "example@gmail.com",
      }),
    ).rejects.toThrowError(UpdateMeNotFoundError);

    // updateMemberが呼ばれていないことを確認
    expect(mockedMemberSystemClient.updateMember).not.toHaveBeenCalled();
  });

  test("[異常系]会員ステータスが本会員ではない", async () => {
    const noExistMemberDummy = temporaryMemberDummyFrom({
      id: "dummyOfficialMemberId",
    });
    mockedMemberRepository.findById = vi
      .fn()
      .mockResolvedValue(noExistMemberDummy);
    mockedMemberSystemClient.updateMember = vi
      .fn()
      .mockResolvedValue(noExistMemberDummy);

    // UpdateMeNotValidMemberErrorがThrowされることを確認
    await expect(
      useCase.execute({
        memberId: noExistMemberDummy.id,
        mailAddress: "example@gmail.com",
      }),
    ).rejects.toThrowError(UpdateMeNotValidMemberError);

    // updateMemberが呼ばれていないことを確認
    expect(mockedMemberSystemClient.updateMember).not.toHaveBeenCalled();
  });
});
