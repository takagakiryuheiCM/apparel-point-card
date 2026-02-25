import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { mockClient } from "aws-sdk-client-mock";
import {
  GetMeUseCase,
  GetMeUseCaseImpl,
  GetMeUseCaseOutput,
  MeNotFoundError,
} from "./get-me-use-case";
import { MemberRepository } from "@/domain/model/member/member-repository";
import { temporaryMemberDummyFrom } from "@/domain/model/member/member.dummy";
import { MemberSystemClientDummy } from "@/domain/support/api-client/member-system-client.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";

const documentMockClient = mockClient(
  DynamoDBDocumentClient,
) as unknown as DynamoDBDocumentClient;

describe("自身の会員データを取得するテスト", () => {
  let mockedMemberRepository: MemberRepository;
  let useCase: GetMeUseCase;

  beforeEach(() => {
    mockedMemberRepository = new MemberRepositoryImpl({
      ddbDoc: documentMockClient,
      memberTableName: "dummy",
      logger: new LoggerDummy(),
    });
    useCase = new GetMeUseCaseImpl({
      memberRepository: mockedMemberRepository,
      memberSystemClient: new MemberSystemClientDummy(),
      logger: new LoggerDummy(),
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("[正常系]自身の会員データが取得できること（仮会員）", async () => {
    const testTemporaryMember = temporaryMemberDummyFrom({
      id: "dummyTemporaryMemberId",
    });
    // モック
    mockedMemberRepository.findById = vi
      .fn<any, ReturnType<typeof mockedMemberRepository.findById>>()
      .mockResolvedValue(testTemporaryMember);

    // 実行
    const useCaseResult = await useCase.execute({
      id: testTemporaryMember.id,
    });

    // 検証
    expect(useCaseResult).toStrictEqual<GetMeUseCaseOutput>({
      member: testTemporaryMember,
    });
  });

  test("[異常系]仮会員の登録が終わっていない場合エラーが発生すること", async () => {
    // モック
    mockedMemberRepository.findById = vi
      .fn<any, ReturnType<typeof mockedMemberRepository.findById>>()
      .mockResolvedValue(null);

    // 実行・検証
    await expect(
      useCase.execute({
        id: "notExistId",
      }),
    ).rejects.toThrowError(MeNotFoundError);
  });
});
