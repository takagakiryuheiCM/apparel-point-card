import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { GetMeUseCaseImpl, GetMeUseCaseOutput } from "./get-me-use-case";
import { Genders } from "@/domain/model/member/member";
import {
  officialMemberDummyFrom,
  temporaryMemberDummyFrom,
} from "@/domain/model/member/member.dummy";
import { MemberSystemClientDummy } from "@/domain/support/api-client/member-system-client.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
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

const { ddb, ddbDoc } = buildLocalDdbClients();
const memberTableName = getRandomIdentifier();

const setUpDependencies = (): {
  getMeUseCase: GetMeUseCaseImpl;
  memberRepository: MemberRepositoryImpl;
} => {
  const logger = new LoggerDummy();

  const memberSystemClient = new MemberSystemClientDummy();

  // リポジトリ
  const memberRepository = new MemberRepositoryImpl({
    ddbDoc,
    memberTableName,
    logger,
  });

  // ユースケース
  const getMeUseCase = new GetMeUseCaseImpl({
    memberRepository,
    memberSystemClient,
    logger,
  });

  return {
    memberRepository,
    getMeUseCase,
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

describe("GetMeUseCaseのテスト", () => {
  test("[正常系]仮会員情報取得に成功", async () => {
    // テストデータの準備
    const { getMeUseCase } = setUpDependencies();
    const id = "dummy";

    const memberDummy = temporaryMemberDummyFrom({
      id,
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: ddbItemFromDomain(memberDummy),
      }),
    );

    // 実行
    const getMeUseCaseResult = await getMeUseCase.execute({
      id,
    });

    // 検証
    expect(getMeUseCaseResult).toStrictEqual<GetMeUseCaseOutput>({
      member: memberDummy,
    });
  });
  test("[正常系]本会員情報取得に成功", async () => {
    // テストデータの準備
    const { getMeUseCase } = setUpDependencies();
    const id = "dummy";

    const memberDummy = officialMemberDummyFrom({
      id,
    });
    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: ddbItemFromDomain(memberDummy),
      }),
    );

    const officialMemberInfo = {
      name: "本会員 太郎",
      email: "official-member@example.com",
      phoneNumber: "09012345678",
      gender: Genders.MALE,
      birthDate: "1990-01-01",
      familyName: "山田",
      givenName: "太郎",
      familyNameKana: "ヤマダ",
      givenNameKana: "タロウ",
      postalCode: "1234567",
      pref: "北海道",
      city: "札幌市",
      address: "１番 テストマンション９９９号室",
    };

    MemberSystemClientDummy.prototype.fetchOfficialMemberData = vi
      .fn()
      .mockResolvedValueOnce(officialMemberInfo);

    // 実行
    const getMeUseCaseResult = await getMeUseCase.execute({
      id,
    });

    // 検証
    expect(getMeUseCaseResult).toStrictEqual<GetMeUseCaseOutput>({
      member: {
        ...memberDummy,
        ...officialMemberInfo,
      },
    });
  });
});
