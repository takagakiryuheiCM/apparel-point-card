import { DeleteTableCommand } from "@aws-sdk/client-dynamodb";
import { GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { ExportAnalyzableMemberUseCaseImpl } from "./export-analyzable-member-use-case";
import {
  officialMemberDummyFrom,
  temporaryMemberDummyFrom,
} from "@/domain/model/member/member.dummy";
import { LoggerImpl } from "@/infrastructure/logger";
import { AnalyzableMemberRepositoryImpl } from "@/infrastructure/repository/analyzable-member-repository";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";
import { dateToIsoString } from "@/util/date-util";
import {
  buildLocalDdbClients,
  buildMemberTableParams,
  getRandomIdentifier,
  refreshTable,
} from "@/util/testing-util/dynamodb";
import {
  buildS3Clients,
  pruneBucket,
  refreshBucket,
} from "@/util/testing-util/s3";

const { ddb, ddbDoc } = buildLocalDdbClients();
const { s3 } = buildS3Clients();
const memberTableName = getRandomIdentifier();
const analyzableMemberBucketName = getRandomIdentifier();

const setUpDependencies = (): {
  memberRepository: MemberRepositoryImpl;
  useCase: ExportAnalyzableMemberUseCaseImpl;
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
  const analyzableMemberRepository = new AnalyzableMemberRepositoryImpl({
    s3Client: s3,
    bucketName: analyzableMemberBucketName,
    logger,
  });
  const useCase = new ExportAnalyzableMemberUseCaseImpl({
    memberRepository,
    analyzableMemberRepository,
    logger,
  });

  return {
    memberRepository,
    useCase,
  };
};

beforeEach(async () => {
  await refreshTable(
    buildMemberTableParams({
      ddb,
      memberTableName,
    }),
  );
  await refreshBucket({
    s3,
    bucketName: analyzableMemberBucketName,
  });
});

afterAll(async () => {
  await ddb.send(
    new DeleteTableCommand({
      TableName: memberTableName,
    }),
  );
  await pruneBucket({
    s3,
    bucketName: analyzableMemberBucketName,
  });
});

describe("ExportAnalyzableMemberUseCaseのテスト", () => {
  test("[正常系] メンバー情報をCSV形式でS3に保存する", async () => {
    // テストデータの準備
    const { useCase, memberRepository } = setUpDependencies();
    const dummyOfficialMember = officialMemberDummyFrom({ id: "1" }); // 本会員:1行目
    const dummyTemporaryMember = temporaryMemberDummyFrom({ id: "2" }); // 仮会員:2行目
    await Promise.all(
      [dummyOfficialMember, dummyTemporaryMember].map((member) =>
        memberRepository.save(member),
      ),
    );

    // 実行
    await useCase.execute();

    // S3に保存されたCSVファイルの内容を取得
    const listResponse = await s3.send(
      new ListObjectsV2Command({
        Bucket: analyzableMemberBucketName,
      }),
    );
    const latestObject = listResponse.Contents?.[0];
    const getResponse = await s3.send(
      new GetObjectCommand({
        Bucket: analyzableMemberBucketName,
        Key: latestObject?.Key,
      }),
    );
    const uploadedCsv = (await getResponse.Body?.transformToString()) ?? "";

    // 出力したCSVの検証
    const [header, officialMemberRow, temporaryMemberRow] =
      uploadedCsv.split("\n");
    if (
      header == null ||
      temporaryMemberRow == null ||
      officialMemberRow == null
    ) {
      throw new Error("CSVの行数が不正で検証失敗");
    }
    const headers = header.split(",");
    const officialMemberRowValues = officialMemberRow.split(",");
    const temporaryMemberRowValues = temporaryMemberRow.split(",");

    // ヘッダー
    expect(headers[0]).toBe("id");
    expect(headers[1]).toBe("membersNumber");
    expect(headers[2]).toBe("status");
    expect(headers[3]).toBe("issuedAt");
    expect(headers[4]).toBe("registeredAt");
    expect(headers[5]).toBe("customerCode");

    // 本会員
    expect(officialMemberRowValues[0]).toBe(dummyOfficialMember.id);
    expect(officialMemberRowValues[1]).toBe(dummyOfficialMember.membersNumber);
    expect(officialMemberRowValues[2]).toBe("OFFICIAL");
    expect(officialMemberRowValues[3]).toBe(
      dateToIsoString(dummyOfficialMember.issuedAt),
    );
    expect(officialMemberRowValues[4]).toBe(
      dateToIsoString(dummyOfficialMember.registeredAt),
    );
    expect(officialMemberRowValues[5]).toBe(dummyOfficialMember.customerCode);

    // 仮会員
    expect(temporaryMemberRowValues[0]).toBe(dummyTemporaryMember.id);
    expect(temporaryMemberRowValues[1]).toBe(
      dummyTemporaryMember.membersNumber,
    );
    expect(temporaryMemberRowValues[2]).toBe("TEMPORARY");
    expect(temporaryMemberRowValues[3]).toBe(
      dateToIsoString(dummyTemporaryMember.issuedAt),
    );
    expect(temporaryMemberRowValues[4]).toBe("");
    expect(temporaryMemberRowValues[5]).toBe("");
  });
});
