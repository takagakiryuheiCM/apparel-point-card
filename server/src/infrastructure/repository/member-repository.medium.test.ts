import { Readable } from "stream";
import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { PutCommand } from "@aws-sdk/lib-dynamodb";
import { LoggerImpl } from "../logger";
import { MemberRepositoryImpl } from "./member-repository";
import type {
  Member,
  OfficialMember,
  TemporaryMember,
} from "@/domain/model/member/member";
import {
  temporaryMemberDummyFrom,
  officialMemberDummyFrom,
  memberDummyFrom,
} from "@/domain/model/member/member.dummy";
import { DataIntegrityError, DatabaseError } from "@/util/error-util";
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
} => {
  const logger = new LoggerImpl({
    logLevel: "DEBUG",
    serviceName: __filename,
  });
  const memberRepository = new MemberRepositoryImpl({
    ddbDoc,
    memberTableName,
    logger,
  });

  return {
    memberRepository,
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
  await ddb.send(
    new DeleteTableCommand({
      TableName: memberTableName,
    }),
  );
});

describe("saveのテスト", () => {
  test("[正常系]テーブルにデータを登録する(仮会員)", async () => {
    const { memberRepository } = setUpDependencies();
    const saveResult = await memberRepository.save(temporaryMemberDummyFrom());
    expect(saveResult).toBeUndefined();
  });
  test("[正常系]テーブルにデータを登録する(本会員)", async () => {
    const { memberRepository } = setUpDependencies();
    const saveResult = await memberRepository.save(officialMemberDummyFrom());
    expect(saveResult).toBeUndefined();
  });

  test("[異常系]登録するデータの値がDynamoDBスキーマに合わない場合、エラーを返す(仮会員)", async () => {
    const { memberRepository } = setUpDependencies();
    const temporaryMemberDummy = temporaryMemberDummyFrom({
      id: undefined,
    } as unknown as TemporaryMember);

    await expect(
      memberRepository.save(temporaryMemberDummy),
    ).rejects.toThrowError(DatabaseError);
  });
  test("[異常系]登録するデータの値がDynamoDBスキーマに合わない場合、エラーを返す(本会員)", async () => {
    const { memberRepository } = setUpDependencies();
    const officialMemberDummy = officialMemberDummyFrom({
      id: undefined,
    } as unknown as OfficialMember);

    await expect(
      memberRepository.save(officialMemberDummy),
    ).rejects.toThrowError(DatabaseError);
  });
});

describe("findByIdのテスト", () => {
  test("[正常系]テーブルからIDをキーにデータを取得する(仮会員)", async () => {
    const { memberRepository } = setUpDependencies();
    const temporaryMemberDummy = temporaryMemberDummyFrom();
    await memberRepository.save(temporaryMemberDummy);

    const findByIdResult = await memberRepository.findById(
      temporaryMemberDummy.id,
    );
    expect(findByIdResult).toStrictEqual<Member>(temporaryMemberDummy);
  });

  test("[正常系]テーブルからIDをキーにデータを取得する(本会員)", async () => {
    const { memberRepository } = setUpDependencies();
    const officialMemberDummy = officialMemberDummyFrom();
    await memberRepository.save(officialMemberDummy);

    const findByIdResult = await memberRepository.findById(
      officialMemberDummy.id,
    );
    expect(findByIdResult).toStrictEqual<Member>(officialMemberDummy);
  });

  test("[異常系]テーブルから取得したデータ型が想定と異なる場合、エラーを返す", async () => {
    const { memberRepository } = setUpDependencies();

    const memberDummy = memberDummyFrom();

    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: {
          id: memberDummy.id,
          membersNumber: memberDummy.membersNumber,
          invalidAttribute: "invalid",
        },
      }),
    );

    await expect(
      memberRepository.findById(memberDummy.id),
    ).rejects.toThrowError(DataIntegrityError);
  });

  test("[異常系]テーブルにデータが無い場合、nullを返す", async () => {
    const { memberRepository } = setUpDependencies();
    const findByIdResult = await memberRepository.findById("dummyId");
    expect(findByIdResult).toBeNull();
  });
});

describe("findAllのテスト", () => {
  test("[正常系]テーブルから1件のデータを取得する", async () => {
    const { memberRepository } = setUpDependencies();
    const temporaryMemberDummy = temporaryMemberDummyFrom();
    await memberRepository.save(temporaryMemberDummy);

    const scanResult = await memberRepository.findAll();
    expect(scanResult).toStrictEqual<Member[]>([temporaryMemberDummy]);
  });

  test("[正常系]テーブルから複数件のデータを取得する", async () => {
    const { memberRepository } = setUpDependencies();
    const temporaryMemberDummy = temporaryMemberDummyFrom({
      id: "dummyId01",
    });
    await memberRepository.save(temporaryMemberDummy);

    const officialMemberDummy = officialMemberDummyFrom({
      id: "dummyId02",
    });
    await memberRepository.save(officialMemberDummy);

    const scanResult = await memberRepository.findAll();
    expect(scanResult).toStrictEqual([
      officialMemberDummy,
      temporaryMemberDummy,
    ]);
  });

  test("[正常系]テーブルから0件のデータを取得する", async () => {
    const { memberRepository } = setUpDependencies();

    const scanResult = await memberRepository.findAll();
    expect(scanResult).toStrictEqual<Member[]>([]);
  });

  test("[異常系]テーブルから取得したデータ型が想定と異なる場合、エラーを返す", async () => {
    const { memberRepository } = setUpDependencies();
    const memberDummy = memberDummyFrom();

    await ddb.send(
      new PutCommand({
        TableName: memberTableName,
        Item: {
          id: memberDummy.id,
          membersNumber: memberDummy.membersNumber,
          invalidAttribute: "invalid",
        },
      }),
    );

    await expect(memberRepository.findAll()).rejects.toThrowError(
      DataIntegrityError,
    );
  });
});

describe("findAllStreamのテスト", () => {
  test("正常系: 登録されたデータをScanしReadableストリーム返却する", async () => {
    const { memberRepository } = setUpDependencies();
    const dummyMembers = Array.from({ length: 10 }, () => memberDummyFrom());
    await Promise.all(
      dummyMembers.map((member) => memberRepository.save(member)),
    );

    const stream = memberRepository.findAllStream();
    expect(stream).toBeInstanceOf(Readable);

    const data: any[] = [];
    for await (const chunk of stream) {
      data.push(chunk);
    }

    expect(data).toEqual(expect.arrayContaining(dummyMembers));
  });
});
