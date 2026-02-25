import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import {
  IntegrateMeUseCaseImpl,
  InvalidAuthorizationStateError,
} from "./integrate-me-use-case";
import { InvalidStateError } from "@/domain/model/authorization-state/authorization-state";
import { authorizationStateDummyFrom } from "@/domain/model/authorization-state/authorization-state.dummy";
import { temporaryMemberDummyFrom } from "@/domain/model/member/member.dummy";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import { MemberSystemClientDummy } from "@/domain/support/api-client/member-system-client.dummy";
import { OAuth2Client } from "@/domain/support/api-client/oauth2-client";
import { OAuth2ClientDummy } from "@/domain/support/api-client/oauth2-client.dummy";
import { Logger } from "@/domain/support/logger";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import {
  AuthorizationStateRepositoryImpl,
  ddbItemFromDomain as authorizationStateItemFromDomain,
} from "@/infrastructure/repository/authorization-state-repository";
import {
  MemberRepositoryImpl,
  ddbItemFromDomain as memberItemFromDomain,
} from "@/infrastructure/repository/member-repository";
import { addDate } from "@/util/date-util";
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
  logger: Logger;
  integrateMeUseCase: IntegrateMeUseCaseImpl;
  memberRepository: MemberRepositoryImpl;
  authorizationStateRepository: AuthorizationStateRepositoryImpl;
  oauth2Client: OAuth2Client;
  memberSystemClient: MemberSystemClient;
} => {
  const logger = new LoggerDummy();

  const oauth2Client = new OAuth2ClientDummy();
  const memberSystemClient = new MemberSystemClientDummy();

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
  const integrateMeUseCase = new IntegrateMeUseCaseImpl({
    memberRepository,
    authorizationStateRepository,
    oauth2Client,
    memberSystemClient,
    logger,
  });

  return {
    logger,
    memberRepository,
    authorizationStateRepository,
    integrateMeUseCase,
    memberSystemClient,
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

describe("会員統合処理のテスト", () => {
  test("[正常系] 正常に会員統合が成功するとエラーが発生しないこと", async () => {
    // テストデータの準備
    const { integrateMeUseCase, memberRepository } = setUpDependencies();
    const memberId = "dummy";

    const memberDummy = temporaryMemberDummyFrom({
      id: memberId,
    });
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId,
      authorizationStateExpiredAt: addDate({
        date: new Date(),
        unit: "minute",
        value: 2,
      }),
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: memberItemFromDomain(memberDummy),
      }),
    );
    await ddb.send(
      new PutCommand({
        TableName: authorizationStateTableName,
        Item: authorizationStateItemFromDomain(authorizationStateDummy),
      }),
    );

    // 実行
    await integrateMeUseCase.execute({
      code: "code",
      state: authorizationStateDummy.authorizationState,
      memberId,
    });

    // 検証
    const updatedMember = await memberRepository.findById(memberId);
    expect(updatedMember).toMatchObject({
      status: "OFFICIAL",
      customerCode: expect.any(String),
      membersNumber: expect.any(String),
      registeredAt: expect.any(Date),
    });
  });

  test("[異常系] 認可状態が存在しない状態ではエラーが発生すること", async () => {
    // テストデータの準備
    const { integrateMeUseCase } = setUpDependencies();
    const memberId = "dummy";

    const memberDummy = temporaryMemberDummyFrom({
      id: memberId,
    });
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId,
      authorizationStateExpiredAt: addDate({
        date: new Date(),
        unit: "minute",
        value: 2,
      }),
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: memberItemFromDomain(memberDummy),
      }),
    );

    // 実行
    await expect(
      integrateMeUseCase.execute({
        code: "code",
        state: authorizationStateDummy.authorizationState,
        memberId,
      }),
    ).rejects.toThrowError(InvalidAuthorizationStateError);
  });

  test("[異常系] 認可状態が不正である場合エラーが発生すること", async () => {
    // テストデータの準備
    const { integrateMeUseCase } = setUpDependencies();
    const memberId = "dummy";

    const memberDummy = temporaryMemberDummyFrom({
      id: memberId,
    });
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId,
      authorizationStateExpiredAt: addDate({
        date: new Date(),
        unit: "minute",
        value: 2,
      }),
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: memberItemFromDomain(memberDummy),
      }),
    );
    await ddb.send(
      new PutCommand({
        TableName: authorizationStateTableName,
        Item: authorizationStateItemFromDomain(authorizationStateDummy),
      }),
    );

    // 実行
    await expect(
      integrateMeUseCase.execute({
        code: "code",
        state: "invalidState",
        memberId,
      }),
    ).rejects.toThrowError(InvalidStateError);
  });

  test("[異常系] 認可状態の無効化に失敗してもエラーが発生しないこと", async () => {
    // テストデータの準備
    const { integrateMeUseCase, authorizationStateRepository, logger } =
      setUpDependencies();

    const memberId = "dummy";
    const memberDummy = temporaryMemberDummyFrom({
      id: memberId,
    });
    const authorizationStateDummy = authorizationStateDummyFrom({
      memberId,
      authorizationStateExpiredAt: addDate({
        date: new Date(),
        unit: "minute",
        value: 2,
      }),
    });

    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: memberItemFromDomain(memberDummy),
      }),
    );
    await ddb.send(
      new PutCommand({
        TableName: authorizationStateTableName,
        Item: authorizationStateItemFromDomain(authorizationStateDummy),
      }),
    );

    // モック
    authorizationStateRepository.save = vi
      .fn()
      .mockRejectedValue(new Error("dummyError"));
    // エラーログ呼び出しの確認
    const errorLogSpy = vi.spyOn(logger, "error");

    // 実行
    await integrateMeUseCase.execute({
      code: "code",
      state: authorizationStateDummy.authorizationState,
      memberId,
    });

    // エラーが握りつぶされていてなおかつエラーログが出力されていること
    expect(errorLogSpy).toHaveBeenCalledOnce();
  });
});
