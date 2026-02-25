import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { mockClient } from "aws-sdk-client-mock";
import { MemberRepository } from "@/domain/model/member/member-repository";
import { temporaryMemberDummyFrom } from "@/domain/model/member/member.dummy";
import { MembersNumberRepository } from "@/domain/model/members-number/members-number-repository";
import { membersNumberDummyFrom } from "@/domain/model/members-number/members-number.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";
import { MembersNumberRepositoryImpl } from "@/infrastructure/repository/members-number-repository";
import {
  RegisterTemporaryMemberUseCaseImpl,
  AlreadyExistMemberError,
  RegisterTemporaryMemberUseCase,
  RegisterTemporaryMemberUseCaseOutput,
} from "@/use-case/register-temporary-member-use-case";
import { getDummyMembersNumber } from "@/util/testing-util/dummy-data";

const documentMockClient = mockClient(
  DynamoDBDocumentClient,
) as unknown as DynamoDBDocumentClient;

describe("RegisterTemporaryMemberUseCaseのテスト", () => {
  let mockedMemberRepository: MemberRepository;
  let mockedMembersNumberRepository: MembersNumberRepository;
  let useCase: RegisterTemporaryMemberUseCase;

  beforeEach(() => {
    mockedMemberRepository = new MemberRepositoryImpl({
      ddbDoc: documentMockClient,
      memberTableName: "dummy",
      logger: new LoggerDummy(),
    });
    mockedMembersNumberRepository = new MembersNumberRepositoryImpl({
      ddbDoc: documentMockClient,
      membersNumberTableName: "dummy",
      logger: new LoggerDummy(),
    });
    useCase = new RegisterTemporaryMemberUseCaseImpl({
      memberRepository: mockedMemberRepository,
      membersNumberRepository: mockedMembersNumberRepository,
      logger: new LoggerDummy(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("[正常系]仮会員登録を行う", async () => {
    // モック
    const testMembersNumber = getDummyMembersNumber();
    const membersNumberDummy = membersNumberDummyFrom({
      membersNumber: testMembersNumber,
      unUsedNumber: testMembersNumber,
    });

    mockedMemberRepository.findById = vi.fn().mockResolvedValue(null);
    mockedMembersNumberRepository.issue = vi
      .fn()
      .mockResolvedValue(membersNumberDummy);
    mockedMemberRepository.save = vi.fn().mockResolvedValue(undefined);

    const id = "dummy";

    // 実行
    const useCaseResult = await useCase.execute({
      id,
    });

    // 検証
    expect(useCaseResult).toStrictEqual<RegisterTemporaryMemberUseCaseOutput>({
      member: temporaryMemberDummyFrom({
        id,
        membersNumber: membersNumberDummy.membersNumber,
        issuedAt: expect.any(Date),
      }),
    });
  });

  test("[異常系]既に会員情報が存在する", async () => {
    // モック
    mockedMemberRepository.findById = vi
      .fn()
      .mockResolvedValue(temporaryMemberDummyFrom());

    // 実行・検証
    await expect(
      useCase.execute({
        id: "dummy",
      }),
    ).rejects.toThrowError(AlreadyExistMemberError);
  });
});
