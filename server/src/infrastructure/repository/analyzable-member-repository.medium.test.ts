import { Readable } from "stream";
import { GetObjectCommand, ListObjectsV2Command } from "@aws-sdk/client-s3";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { AnalyzableMemberRepositoryImpl } from "@/infrastructure/repository/analyzable-member-repository";
import { getRandomIdentifier } from "@/util/testing-util/dynamodb";
import { buildS3Clients, refreshBucket } from "@/util/testing-util/s3";

const { s3 } = buildS3Clients();
const analyzableMemberBucketName = getRandomIdentifier();

const setUpDependencies = (): {
  analyzableMemberRepository: AnalyzableMemberRepositoryImpl;
} => {
  const analyzableMemberRepository = new AnalyzableMemberRepositoryImpl({
    s3Client: s3,
    bucketName: analyzableMemberBucketName,
    logger: new LoggerDummy(),
  });

  return {
    analyzableMemberRepository,
  };
};

beforeEach(async () => {
  await refreshBucket({
    s3,
    bucketName: analyzableMemberBucketName,
  });
});

describe("saveのテスト", () => {
  test("[正常系] S3にストリームをアップロードする", async () => {
    const dummyMemberCsv = `
id,membersNumber,status,issuedAt,registeredAt,customerCode
dummy-id,dummy-membersNumber,OFFICIAL,2021-01-01T00:00:00.000Z,2021-01-01T00:00:00.000Z,dummy-customerCode
`;
    const { analyzableMemberRepository } = setUpDependencies();
    const memberStream = Readable.from(dummyMemberCsv);

    await analyzableMemberRepository.save(memberStream);

    // アップロードしたオブジェクト一覧を取得
    const listResponse = await s3.send(
      new ListObjectsV2Command({
        Bucket: analyzableMemberBucketName,
      }),
    );
    const latestObject = listResponse.Contents?.[0];
    expect(latestObject?.Key).toMatch(/^analyzable-members-.+\.csv$/);

    // GetObjectを使用してオブジェクトの内容を取得
    const getResponse = await s3.send(
      new GetObjectCommand({
        Bucket: analyzableMemberBucketName,
        Key: latestObject?.Key,
      }),
    );
    const content = await getResponse.Body?.transformToString();

    expect(content).toEqual(dummyMemberCsv);
  });
});
