import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  RegisterTemporaryMemberUseCaseImpl,
  RegisterTemporaryMemberUseCaseOutput,
} from "./register-temporary-member-use-case";
import { TemporaryMember } from "@/domain/model/member/member";
import { temporaryMemberDummyFrom } from "@/domain/model/member/member.dummy";
import { membersNumberDummyFrom } from "@/domain/model/members-number/members-number.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";
import {
  MembersNumberRepositoryImpl,
  ddbItemFromDomain,
} from "@/infrastructure/repository/members-number-repository";
import { getDummyMembersNumber } from "@/util/testing-util/dummy-data";
import {
  buildLocalDdbClients,
  buildMemberTableParams,
  buildMembersNumberTableParams,
  getRandomIdentifier,
  refreshTable,
} from "@/util/testing-util/dynamodb";

const { ddb, ddbDoc } = buildLocalDdbClients();
const memberTableName = getRandomIdentifier();
const membersNumberTableName = getRandomIdentifier();

const setUpDependencies = (): {
  memberRepository: MemberRepositoryImpl;
  registerTemporaryMemberUseCase: RegisterTemporaryMemberUseCaseImpl;
} => {
  const logger = new LoggerDummy();

  // リポジトリ
  const memberRepository = new MemberRepositoryImpl({
    ddbDoc,
    memberTableName,
    logger,
  });
  const membersNumberRepository = new MembersNumberRepositoryImpl({
    ddbDoc,
    membersNumberTableName,
    logger,
  });

  // ユースケース
  const registerTemporaryMemberUseCase = new RegisterTemporaryMemberUseCaseImpl(
    {
      memberRepository,
      membersNumberRepository,
      logger,
    },
  );

  return {
    memberRepository,
    registerTemporaryMemberUseCase,
  };
};

beforeEach(async () => {
  await refreshTable(
    buildMemberTableParams({
      ddb,
      memberTableName,
    }),
  );
  await refreshTable(
    buildMembersNumberTableParams({
      ddb,
      membersNumberTableName,
    }),
  );
});

afterAll(async () => {
  await Promise.all(
    [memberTableName, membersNumberTableName].map((tableName) =>
      ddb.send(
        new DeleteTableCommand({
          TableName: tableName,
        }),
      ),
    ),
  );
});

describe("RegisterTemporaryMemberUseCaseのテスト", () => {
  test("[正常系]仮会員登録後、会員情報取得に成功", async () => {
    // テストデータの準備
    const testMembersNumber = getDummyMembersNumber();
    const { registerTemporaryMemberUseCase, memberRepository } =
      setUpDependencies();
    const id = "dummy";

    const membersNumberDummy = membersNumberDummyFrom({
      membersNumber: testMembersNumber,
      unUsedNumber: testMembersNumber,
    });
    await ddb.send(
      new PutCommand({
        TableName: membersNumberTableName,
        Item: ddbItemFromDomain(membersNumberDummy),
      }),
    );

    // 実行
    const registerTemporaryMemberUseCaseResult =
      await registerTemporaryMemberUseCase.execute({
        id,
      });
    const actualMember = await memberRepository.findById(id);

    // 検証
    expect(
      registerTemporaryMemberUseCaseResult,
    ).toStrictEqual<RegisterTemporaryMemberUseCaseOutput>({
      member: temporaryMemberDummyFrom({
        id,
        membersNumber: membersNumberDummy.membersNumber,
        issuedAt: expect.any(Date),
      }),
    });
    expect(actualMember).toStrictEqual(
      new TemporaryMember({
        id,
        membersNumber: membersNumberDummy.membersNumber,
        issuedAt: expect.any(Date) as unknown as Date,
      }),
    );
  });
});
