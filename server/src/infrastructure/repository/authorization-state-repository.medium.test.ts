import {
  DeleteTableCommand,
  ListTablesCommand,
} from "@aws-sdk/client-dynamodb";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

import {
  AuthorizationStateRepositoryImpl,
  ddbItemFromDomain,
} from "./authorization-state-repository";
import {} from "@/domain/model/authorization-state/authorization-state-repository";
import { AuthorizationState } from "@/domain/model/authorization-state/authorization-state";
import { authorizationStateDummyFrom } from "@/domain/model/authorization-state/authorization-state.dummy";
import { Logger } from "@/domain/support/logger";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { DatabaseError } from "@/util/error-util";
import { getDummyLineUserId } from "@/util/testing-util/dummy-data";
import {
  buildLocalDdbClients,
  getRandomIdentifier,
  refreshTable,
} from "@/util/testing-util/dynamodb";
import { buildAuthorizationStateTableParams } from "@/util/testing-util/dynamodb-tables/authorization-state-table";

const { ddb, ddbDoc } = buildLocalDdbClients();
const authorizationStateTableName = getRandomIdentifier();

const setUpDependencies = (): {
  authorizationStateRepository: AuthorizationStateRepositoryImpl;
  logger: Logger;
} => {
  const logger = new LoggerDummy();
  const authorizationStateRepository = new AuthorizationStateRepositoryImpl({
    ddbDoc,
    authorizationStateTableName,
    logger,
  });

  return {
    authorizationStateRepository,
    logger,
  };
};

beforeEach(async () => {
  await refreshTable(
    buildAuthorizationStateTableParams({
      ddb,
      authorizationStateTableName,
    }),
  );
});

afterAll(async () => {
  const { TableNames: tableNames } = await ddb.send(new ListTablesCommand({}));
  if ((tableNames ?? []).includes(authorizationStateTableName)) {
    await ddb.send(
      new DeleteTableCommand({ TableName: authorizationStateTableName }),
    );
  }
});

describe("findByMemberIdのテスト", () => {
  test("[正常系] 会員IDを指定して取得できること", async () => {
    const { authorizationStateRepository } = setUpDependencies();

    const dummyMemberId = getDummyLineUserId();

    // 事前に登録
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId: dummyMemberId,
    });
    await ddb.send(
      new PutCommand({
        TableName: authorizationStateTableName,
        Item: ddbItemFromDomain(authorizationStateDummy),
      }),
    );

    // 実行
    const result =
      await authorizationStateRepository.findByMemberId(dummyMemberId);
    if (result === null) throw new Error("result is null");

    expect(result.memberId).toBe(authorizationStateDummy.memberId);
    expect(result.authorizationState).toBe(
      authorizationStateDummy.authorizationState,
    );
    // WARN: `authorizationStateExpiredAt`はUNIXタイムスタンプ変換時にミリ秒以下が欠落するためチェックしない
  });

  test("[異常系] 存在しない会員IDを指定するとnullが返却されること", async () => {
    const { authorizationStateRepository } = setUpDependencies();

    // 事前に登録
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId: getDummyLineUserId(),
    });
    await ddb.send(
      new PutCommand({
        TableName: authorizationStateTableName,
        Item: ddbItemFromDomain(authorizationStateDummy),
      }),
    );

    // 実行
    const result = await authorizationStateRepository.findByMemberId(
      "nonExistentMemberId",
    );

    expect(result).toBeNull();
  });
});

describe("saveのテスト", () => {
  test("[正常系]テーブルにデータを登録できること", async () => {
    const { authorizationStateRepository } = setUpDependencies();
    const authorizationStateDummy = authorizationStateDummyFrom();
    await authorizationStateRepository.save(authorizationStateDummy);

    const { Item: actualDdbItemData } = await ddb.send(
      new GetCommand({
        TableName: authorizationStateTableName,
        Key: {
          memberId: authorizationStateDummy.memberId,
        },
      }),
    );
    expect(actualDdbItemData).not.toBeUndefined();
  });

  test("[異常系]登録するデータの値がDynamoDBスキーマに合わない場合、エラーを返す", async () => {
    const { authorizationStateRepository } = setUpDependencies();
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId: undefined,
    }) as unknown as AuthorizationState;

    await expect(
      authorizationStateRepository.save(authorizationStateDummy),
    ).rejects.toThrowError(DatabaseError);
  });
});
