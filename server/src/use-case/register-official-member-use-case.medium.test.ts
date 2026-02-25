import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { RegisterOfficialMemberUseCaseImpl } from "./register-official-member-use-case";
import { Genders } from "@/domain/model/member/member";
import { temporaryMemberDummyFrom } from "@/domain/model/member/member.dummy";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import { MemberSystemClientDummy } from "@/domain/support/api-client/member-system-client.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";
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
  memberSystemClient: MemberSystemClient;
  registerOfficialMemberUseCase: RegisterOfficialMemberUseCaseImpl;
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
  const registerOfficialMemberUseCase = new RegisterOfficialMemberUseCaseImpl({
    memberRepository,
    memberSystemClient,
    logger,
  });

  return {
    memberRepository,
    memberSystemClient,
    registerOfficialMemberUseCase,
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

describe("RegisterOfficialMemberUseCaseのテスト", () => {
  test("[正常系]本会員登録後、会員情報取得に成功", async () => {
    // テストデータの準備
    const {
      registerOfficialMemberUseCase,
      memberRepository,
      memberSystemClient,
    } = setUpDependencies();
    const memberId = "dummy";

    const temporaryMemberDummy = temporaryMemberDummyFrom({ id: memberId });
    await memberRepository.save(temporaryMemberDummy);

    memberSystemClient.registerMember = vi
      .fn()
      .mockResolvedValue({ newCustomerCode: "newCode" });

    // 実行
    await registerOfficialMemberUseCase.execute({
      memberId,
      mailAddress: "example@example.com",
      password: "password",
      familyName: "山田",
      givenName: "太郎",
      familyNameKana: "ヤマダ",
      givenNameKana: "タロウ",
      postalCode: "1234567",
      pref: "北海道",
      city: "札幌市",
      address: "１番 テストマンション９９９号室",
      phoneNumber: "09012345678",
      birthDate: "2000-01-01",
      gender: Genders.MALE,
    });
    const actualMember = await memberRepository.findById(memberId);

    // 検証
    expect(actualMember).toEqual(
      expect.objectContaining({
        id: memberId,
        status: "OFFICIAL",
        customerCode: "newCode",
      }),
    );
  });
});
