import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  AlreadyOfficialMemberError,
  CreateAuthorizationUrlUseCaseImpl,
  CreateAuthorizationUrlUseCaseOutput,
  MemberNotFoundError,
} from "./create-authorization-url-use-case";
import {
  officialMemberDummyFrom,
  temporaryMemberDummyFrom,
} from "@/domain/model/member/member.dummy";
import { OAuth2Client } from "@/domain/support/api-client/oauth2-client";
import { OAuth2ClientDummy } from "@/domain/support/api-client/oauth2-client.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { AuthorizationStateRepositoryImpl } from "@/infrastructure/repository/authorization-state-repository";
import {
  MemberRepositoryImpl,
  ddbItemFromDomain,
} from "@/infrastructure/repository/member-repository";
import {
  buildLocalDdbClients,
  buildMemberTableParams,
  getRandomIdentifier,
  refreshTable,
} from "@/util/testing-util/dynamodb";
import { buildAuthorizationStateTableParams } from "@/util/testing-util/dynamodb-tables/authorization-state-table";

const { ddb, ddbDoc } = buildLocalDdbClients();
const memberTableName = getRandomIdentifier();
const authorizationStateTableName = getRandomIdentifier();

const setUpDependencies = (): {
  createAuthorizationUrlUseCase: CreateAuthorizationUrlUseCaseImpl;
  memberRepository: MemberRepositoryImpl;
  authorizationStateRepository: AuthorizationStateRepositoryImpl;
  oauth2Client: OAuth2Client;
} => {
  const logger = new LoggerDummy();

  const oauth2Client = new OAuth2ClientDummy();

  // リポジトリ
  const memberRepository = new MemberRepositoryImpl({
    ddbDoc,
    memberTableName,
    logger,
  });

  const authorizationStateRepository = new AuthorizationStateRepositoryImpl({
    ddbDoc,
    authorizationStateTableName,
    logger,
  });

  // ユースケース
  const createAuthorizationUrlUseCase = new CreateAuthorizationUrlUseCaseImpl({
    memberRepository,
    authorizationStateRepository,
    oauth2Client,
    logger,
  });

  return {
    memberRepository,
    authorizationStateRepository,
    createAuthorizationUrlUseCase,
    oauth2Client,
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
    buildAuthorizationStateTableParams({
      ddb,
      authorizationStateTableName,
    }),
  );
});

afterAll(async () => {
  await Promise.all(
    [memberTableName, authorizationStateTableName].map((tableName) =>
      ddb.send(
        new DeleteTableCommand({
          TableName: tableName,
        }),
      ),
    ),
  );
});

describe("認可URL作成ユースケースのテスト", () => {
  test("[正常系]仮会員がアクセスすると認可URLを取得できること", async () => {
    // テストデータの準備
    const { createAuthorizationUrlUseCase, oauth2Client } = setUpDependencies();
    const memberId = "dummy";

    const memberDummy = temporaryMemberDummyFrom({
      id: memberId,
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: ddbItemFromDomain(memberDummy),
      }),
    );

    // 実行
    const createAuthorizationUrlUseCaseResult =
      await createAuthorizationUrlUseCase.execute({ memberId });

    // 検証
    expect(
      createAuthorizationUrlUseCaseResult,
    ).toStrictEqual<CreateAuthorizationUrlUseCaseOutput>({
      authorizationUrl: oauth2Client.getAuthorizationUrl({ state: "state" }),
    });
  });

  test("[異常系]本会員がアクセスするとAlreadyOfficialMemberErrorが発生すること", async () => {
    // テストデータの準備
    const { createAuthorizationUrlUseCase } = setUpDependencies();
    const memberId = "dummy";

    const memberDummy = officialMemberDummyFrom({
      id: memberId,
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: ddbItemFromDomain(memberDummy),
      }),
    );

    // 検証
    await expect(
      createAuthorizationUrlUseCase.execute({ memberId }),
    ).rejects.toThrowError(AlreadyOfficialMemberError);
  });

  test("[異常系]未登録のユーザーがアクセスするとMemberNotFoundErrorが発生すること", async () => {
    // テストデータの準備
    const { createAuthorizationUrlUseCase } = setUpDependencies();
    const memberId = "dummy";

    // 検証
    await expect(
      createAuthorizationUrlUseCase.execute({ memberId }),
    ).rejects.toThrowError(MemberNotFoundError);
  });
});
