import { DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { mockClient } from "aws-sdk-client-mock";
import { MemberRepositoryImpl } from "./member-repository";
import {
  Member,
  MemberStatuses,
  TemporaryMember,
} from "@/domain/model/member/member";
import { LoggerDummy } from "@/domain/support/logger/dummy";

const documentMockClient = mockClient(DynamoDBDocumentClient);
describe("MemberRepositoryImpl", () => {
  describe("findAll", () => {
    let memberRepositoryImpl: MemberRepositoryImpl;

    beforeEach(() => {
      memberRepositoryImpl = new MemberRepositoryImpl({
        // @ts-expect-error AwsStubの型互換を無視
        ddbDoc: documentMockClient,
        memberTableName: "dummy",
        logger: new LoggerDummy(),
      });
    });

    afterEach(() => {
      vi.clearAllMocks();
    });

    test("[正常系]DynamoDBからのレスポンスにLastEvaluatedKeyが含まれる", async () => {
      const dummyDdbMemberItem = {
        id: "dummy01",
        membersNumber: "3000021447578",
        issuedAt: "2021-01-01T00:00:00.000Z",
        status: MemberStatuses.TEMPORARY,
      };
      // モック
      documentMockClient
        .on(ScanCommand)
        .resolvesOnce({
          Items: [dummyDdbMemberItem, { ...dummyDdbMemberItem, id: "dummy02" }],
          LastEvaluatedKey: { id: "dummy02" },
        })
        .resolvesOnce({
          Items: [
            { ...dummyDdbMemberItem, id: "dummy03" },
            { ...dummyDdbMemberItem, id: "dummy04" },
          ],
          LastEvaluatedKey: { id: "dummy04" },
        })
        .resolvesOnce({
          Items: [{ ...dummyDdbMemberItem, id: "dummy05" }],
        });

      // 実行
      const actual = await memberRepositoryImpl.findAll();

      // 検証
      expect(actual).toStrictEqual<Member[]>([
        new TemporaryMember({
          ...dummyDdbMemberItem,
          issuedAt: new Date("2021-01-01T00:00:00.000Z"),
        }),
        new TemporaryMember({
          ...dummyDdbMemberItem,
          id: "dummy02",
          issuedAt: new Date("2021-01-01T00:00:00.000Z"),
        }),
        new TemporaryMember({
          ...dummyDdbMemberItem,
          id: "dummy03",
          issuedAt: new Date("2021-01-01T00:00:00.000Z"),
        }),
        new TemporaryMember({
          ...dummyDdbMemberItem,
          id: "dummy04",
          issuedAt: new Date("2021-01-01T00:00:00.000Z"),
        }),
        new TemporaryMember({
          ...dummyDdbMemberItem,
          id: "dummy05",
          issuedAt: new Date("2021-01-01T00:00:00.000Z"),
        }),
      ]);
    });
  });
});
