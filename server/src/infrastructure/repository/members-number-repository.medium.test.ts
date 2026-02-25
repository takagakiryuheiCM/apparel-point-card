import {
  DeleteTableCommand,
  ListTablesCommand,
} from "@aws-sdk/client-dynamodb";
import { GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

import {
  MembersNumberRepositoryImpl,
  ddbItemFromDomain,
} from "./members-number-repository";
import { MembersNumber } from "@/domain/model/members-number/members-number";
import {
  AlreadyUsedMembersNumberError,
  NotFoundUnusedMembersNumberError,
} from "@/domain/model/members-number/members-number-repository";
import { membersNumberDummyFrom } from "@/domain/model/members-number/members-number.dummy";
import { Logger } from "@/domain/support/logger";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { getDummyMembersNumber } from "@/util/testing-util/dummy-data";
import {
  buildLocalDdbClients,
  buildMembersNumberTableParams,
  getRandomIdentifier,
  refreshTable,
} from "@/util/testing-util/dynamodb";

const { ddb, ddbDoc } = buildLocalDdbClients();
const membersNumberTableName = getRandomIdentifier();

const setUpDependencies = (): {
  membersNumberRepository: MembersNumberRepositoryImpl;
  logger: Logger;
} => {
  const logger = new LoggerDummy();
  const membersNumberRepository = new MembersNumberRepositoryImpl({
    ddbDoc,
    membersNumberTableName,
    logger,
  });

  return {
    membersNumberRepository,
    logger,
  };
};

beforeEach(async () => {
  await refreshTable(
    buildMembersNumberTableParams({
      ddb,
      membersNumberTableName,
    }),
  );
});

afterAll(async () => {
  const { TableNames: tableNames } = await ddb.send(new ListTablesCommand({}));
  if ((tableNames ?? []).includes(membersNumberTableName)) {
    await ddb.send(
      new DeleteTableCommand({ TableName: membersNumberTableName }),
    );
  }
});

describe("updateOnlyUnusedのテスト", () => {
  test("[正常系]未使用から使用済みに更新されること", async () => {
    const { membersNumberRepository } = setUpDependencies();

    // 未使用のデータを登録
    const testMembersNumber = getDummyMembersNumber();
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
    const usedMembersNumber = new MembersNumber({
      membersNumber: membersNumberDummy.membersNumber,
    });
    const updateOnlyUnusedResult =
      await membersNumberRepository.updateOnlyUnused(usedMembersNumber);

    // 更新後データの取得
    const actual = await ddb.send(
      new GetCommand({
        TableName: membersNumberTableName,
        Key: {
          membersNumber: usedMembersNumber.membersNumber,
        },
      }),
    );

    // 検証
    expect(updateOnlyUnusedResult).toBeUndefined();
    expect(actual.Item).toStrictEqual({ ...usedMembersNumber });
  });
  test("[異常系]既に使用済みのメンバーズナンバーの場合、「すでに使用されているメンバーズナンバー」のエラーが発生すること", async () => {
    const { membersNumberRepository } = setUpDependencies();

    // 使用済みデータを登録
    const membersNumberDummy = membersNumberDummyFrom({
      membersNumber: getDummyMembersNumber(),
    });
    await ddb.send(
      new PutCommand({
        TableName: membersNumberTableName,
        Item: ddbItemFromDomain(membersNumberDummy),
      }),
    );

    // 実行・検証
    await expect(
      membersNumberRepository.updateOnlyUnused(membersNumberDummy),
    ).rejects.toThrowError(AlreadyUsedMembersNumberError);

    // 更新後データの取得
    const actual = await ddb.send(
      new GetCommand({
        TableName: membersNumberTableName,
        Key: {
          membersNumber: membersNumberDummy.membersNumber,
        },
      }),
    );
    expect(actual.Item).toStrictEqual({
      ...membersNumberDummy,
    });
  });

  test("[異常系]予期せぬエラーがハンドリングできていること", async () => {
    const { membersNumberRepository, logger } = setUpDependencies();
    logger.error = vi.fn();

    // Tableを削除しておく
    await ddb.send(
      new DeleteTableCommand({
        TableName: membersNumberTableName,
      }),
    );

    // 実行・検証
    await expect(
      membersNumberRepository.updateOnlyUnused(membersNumberDummyFrom({})),
    ).rejects.toThrowError();
    // ロガーにエラーが出力されていること
    expect(logger.error).toBeCalledTimes(1);
  });
});

describe("findSomeUnusedのテスト", () => {
  test("[正常系]未使用のみが取得されていること", async () => {
    const { membersNumberRepository } = setUpDependencies();

    // 使用済みと未使用データを一件ずつ登録
    const testMembersNumber1 = getDummyMembersNumber();
    const testMembersNumber2 = getDummyMembersNumber();
    const usedMembersNumber = membersNumberDummyFrom({
      membersNumber: testMembersNumber2,
    });
    const unusedMembersNumber = membersNumberDummyFrom({
      membersNumber: testMembersNumber1,
      unUsedNumber: testMembersNumber1,
    });
    await Promise.all(
      [usedMembersNumber, unusedMembersNumber].map((membersNumber) =>
        ddb.send(
          new PutCommand({
            TableName: membersNumberTableName,
            Item: ddbItemFromDomain(membersNumber),
          }),
        ),
      ),
    );

    // 実行
    const findSomeUnusedResult = await membersNumberRepository.findSomeUnused();

    // 検証
    expect(findSomeUnusedResult).toStrictEqual<MembersNumber[]>([
      unusedMembersNumber,
    ]);
  });

  test("[正常系]LIMITの件数内で取得されていること", async () => {
    const { membersNumberRepository } = setUpDependencies();

    // 未使用データを多数登録
    const TEST_DATA_SIZE = 40;
    const LIMIT = 30;
    // ダミーデータをTEST_DATA_SIZE数作成
    const dummyMembersNumber = () => {
      const testDataArray = [];
      for (let i = 0; i < TEST_DATA_SIZE; i++) {
        const dummyNumber = getDummyMembersNumber();
        const testData = new MembersNumber({
          membersNumber: dummyNumber,
          unUsedNumber: dummyNumber,
        });
        testDataArray.push(testData);
      }
      return testDataArray;
    };
    await Promise.all(
      dummyMembersNumber().map((i) =>
        ddb.send(
          new PutCommand({
            TableName: membersNumberTableName,
            Item: ddbItemFromDomain(
              membersNumberDummyFrom({
                membersNumber: i.membersNumber,
                unUsedNumber: i.unUsedNumber,
              }),
            ),
          }),
        ),
      ),
    );

    // 実行
    const findSomeUnusedResult = await membersNumberRepository.findSomeUnused();

    // 検証
    expect(findSomeUnusedResult).toEqual<MembersNumber[]>(
      expect.any(Array<MembersNumber>) as any[],
    );
    expect(findSomeUnusedResult).toHaveLength(LIMIT);
  });

  test("[異常系]取得件数が0件の場合エラーを返却すること", async () => {
    const { membersNumberRepository } = setUpDependencies();

    await expect(membersNumberRepository.findSomeUnused()).rejects.toThrowError(
      NotFoundUnusedMembersNumberError,
    );
  });
});

describe("issueのテスト", () => {
  test("[正常系]未使用のメンバーズナンバーが払い出されること", async () => {
    const { membersNumberRepository } = setUpDependencies();

    // 未使用データを登録
    const testMembersNumber = getDummyMembersNumber();
    const unusedMembersNumber = membersNumberDummyFrom({
      membersNumber: testMembersNumber,
      unUsedNumber: testMembersNumber,
    });
    await ddb.send(
      new PutCommand({
        TableName: membersNumberTableName,
        Item: ddbItemFromDomain(unusedMembersNumber),
      }),
    );

    // 実行
    const issueResult = await membersNumberRepository.issue();

    // 検証
    expect(issueResult).toStrictEqual<MembersNumber>(
      new MembersNumber({ membersNumber: testMembersNumber }),
    );
    const { Item: actualData } = await ddb.send(
      new GetCommand({
        TableName: membersNumberTableName,
        Key: {
          membersNumber: unusedMembersNumber.membersNumber,
        },
      }),
    );
    if (actualData == null) {
      throw new Error("Actual data not found");
    }
    expect(actualData["unUsedNumber"]).toBeUndefined();
  });
});
