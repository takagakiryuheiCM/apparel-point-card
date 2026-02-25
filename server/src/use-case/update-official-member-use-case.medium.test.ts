import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";

import { UpdateOfficialMemberUseCaseImpl } from "./update-official-member-use-case";
import { officialMemberDummyFrom } from "@/domain/model/member/member.dummy";

import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import { MemberSystemClientDummy } from "@/domain/support/api-client/member-system-client.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import {
  ddbItemFromDomain,
  MemberRepositoryImpl,
} from "@/infrastructure/repository/member-repository";
import {
  buildLocalDdbClients,
  buildMemberTableParams,
  getRandomIdentifier,
  refreshTable,
} from "@/util/testing-util/dynamodb";

const { ddb, ddbDoc } = buildLocalDdbClients();
const memberTableName = getRandomIdentifier();

const setUpDependencies = (): {
  memberRepository: MemberRepositoryImpl;
  updateOfficialMemberUseCase: UpdateOfficialMemberUseCaseImpl;
  mockedMemberSystemClient: MemberSystemClient;
} => {
  const logger = new LoggerDummy();

  // リポジトリ
  const memberRepository = new MemberRepositoryImpl({
    ddbDoc,
    memberTableName,
    logger,
  });
  const mockedMemberSystemClient = new MemberSystemClientDummy();

  // ユースケース
  const updateOfficialMemberUseCase = new UpdateOfficialMemberUseCaseImpl({
    memberRepository,
    memberSystemClient: mockedMemberSystemClient,
    logger,
  });

  return {
    memberRepository,
    updateOfficialMemberUseCase,
    mockedMemberSystemClient,
  };
};

beforeEach(async () => {
  await refreshTable(
    buildMemberTableParams({
      ddb,
      memberTableName,
    }),
  );
});

afterAll(async () => {
  await Promise.all(
    [memberTableName].map((tableName) =>
      ddb.send(
        new DeleteTableCommand({
          TableName: tableName,
        }),
      ),
    ),
  );
});

describe("UpdateOfficialMemberUseCaseのテスト", () => {
  test("[正常系]本会員登録後、会員情報の更新に成功", async () => {
    // テストデータの準備
    const officialMemberDummy = officialMemberDummyFrom({
      id: "dummyOfficialMemberId",
    });
    const {
      updateOfficialMemberUseCase,
      memberRepository,
      mockedMemberSystemClient,
    } = setUpDependencies();

    // テストデータをDBに登録
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: ddbItemFromDomain(officialMemberDummy),
      }),
    );

    // 会員システムのupdateMember()をモック
    mockedMemberSystemClient.updateMember = vi
      .fn()
      .mockResolvedValue(undefined);

    // 実行
    await updateOfficialMemberUseCase.execute({
      memberId: officialMemberDummy.id,
      mailAddress: "test.user@example.com",
    });
    const registeredOfficialMember = await memberRepository.findById(
      officialMemberDummy.id,
    );

    // MemberDBに登録済みの本会員ユーザーで会員システムへのリクエストが送信されたかを検証
    expect(mockedMemberSystemClient.updateMember).toHaveBeenCalledWith(
      expect.objectContaining({
        memberId: registeredOfficialMember?.id,
        mailAddress: "test.user@example.com",
      }),
    );
  });
});
