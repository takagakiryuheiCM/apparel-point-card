import { Readable, Transform } from "stream";
import {
  GetCommand,
  type DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { z } from "zod";
import { dateStringSchema } from "../infrastructure-util/custom-schema-util";
import {
  TemporaryMember,
  type Member,
  OfficialMember,
  MemberStatuses,
} from "@/domain/model/member/member";
import type { MemberRepository } from "@/domain/model/member/member-repository";
import type { Logger } from "@/domain/support/logger";
import { scanIntoReadableStream } from "@/infrastructure/infrastructure-util/dynamodb-util";
import { dateFromIsoString, dateToIsoString } from "@/util/date-util";
import { DataIntegrityError, DatabaseError } from "@/util/error-util";

/**
 * DynamoDBへ格納時のスキーマと型
 */
const temporaryMemberDdbItemSchema = z.object({
  id: z.string(),
  membersNumber: z.string(),
  status: z.literal(MemberStatuses.TEMPORARY),
  issuedAt: dateStringSchema,
});
const officialMemberDdbItemSchema = z.object({
  id: z.string(),
  membersNumber: z.string(),
  status: z.literal(MemberStatuses.OFFICIAL),
  issuedAt: dateStringSchema,
  registeredAt: dateStringSchema,
  customerCode: z.string(),
});
export const memberDdbItemSchema = z.union([
  temporaryMemberDdbItemSchema,
  officialMemberDdbItemSchema,
]);
type MemberDdbItem = z.infer<typeof memberDdbItemSchema>;

export const ddbItemToDomain = (ddbItem: MemberDdbItem): Member =>
  ddbItem.status === MemberStatuses.TEMPORARY
    ? new TemporaryMember({
        id: ddbItem.id,
        membersNumber: ddbItem.membersNumber,
        issuedAt: dateFromIsoString(ddbItem.issuedAt),
      })
    : new OfficialMember({
        id: ddbItem.id,
        membersNumber: ddbItem.membersNumber,
        issuedAt: dateFromIsoString(ddbItem.issuedAt),
        registeredAt: dateFromIsoString(ddbItem.registeredAt),
        customerCode: ddbItem.customerCode,
      });

export const ddbItemFromDomain = (member: Member): MemberDdbItem =>
  member.status === MemberStatuses.TEMPORARY
    ? {
        id: member.id,
        membersNumber: member.membersNumber,
        issuedAt: dateToIsoString(member.issuedAt),
        status: MemberStatuses.TEMPORARY,
      }
    : {
        id: member.id,
        membersNumber: member.membersNumber,
        issuedAt: dateToIsoString(member.issuedAt),
        status: MemberStatuses.OFFICIAL,
        registeredAt: dateToIsoString(member.registeredAt),
        customerCode: member.customerCode,
      };

/**
 * リポジトリの実装
 */
type MemberRepositoryProps = {
  ddbDoc: DynamoDBDocumentClient;
  memberTableName: string;
  logger: Logger;
};

export class MemberRepositoryImpl implements MemberRepository {
  readonly #ddbDoc: DynamoDBDocumentClient;

  readonly #memberTableName: string;

  readonly #logger: Logger;

  constructor({ ddbDoc, memberTableName, logger }: MemberRepositoryProps) {
    this.#ddbDoc = ddbDoc;
    this.#memberTableName = memberTableName;
    this.#logger = logger;
  }

  async findById(id: string): Promise<Member | null> {
    this.#logger.debug("入力されたLineUserId", { id });

    const { Item: memberDdbItem } = await this.#ddbDoc.send(
      new GetCommand({
        TableName: this.#memberTableName,
        Key: {
          id,
        },
      }),
    );

    this.#logger.debug("DDBからの取得結果", memberDdbItem);

    if (memberDdbItem == null) {
      return null;
    }

    const parsed = memberDdbItemSchema.safeParse(memberDdbItem);

    if (!parsed.success) {
      throw new DataIntegrityError("Invalid member data");
    }

    const member = ddbItemToDomain(parsed.data);
    return member;
  }

  async save(member: Member): Promise<undefined> {
    try {
      const memberDdbItem = ddbItemFromDomain(member);
      this.#logger.debug("DB登録値", memberDdbItem);
      await this.#ddbDoc.send(
        new PutCommand({
          TableName: this.#memberTableName,
          Item: memberDdbItem,
        }),
      );
    } catch (error) {
      this.#logger.error("会員保存処理で予期せぬエラー発生", error as Error);
      throw new DatabaseError();
    }
  }

  async findAll(): Promise<Member[]> {
    const memberDdbItems = [];
    let scanOutput;
    let lastEvaluatedKey: Record<string, unknown> | undefined;
    do {
      scanOutput = await this.#ddbDoc.send(
        new ScanCommand({
          TableName: this.#memberTableName,
          ...(lastEvaluatedKey != null
            ? { ExclusiveStartKey: lastEvaluatedKey }
            : {}),
        }),
      );
      if (scanOutput.Items != null) {
        memberDdbItems.push(...scanOutput.Items);
      }
      lastEvaluatedKey = scanOutput.LastEvaluatedKey;
    } while (scanOutput.LastEvaluatedKey != null);

    const members = memberDdbItems.map((memberDdbItem) => {
      const parsed = memberDdbItemSchema.safeParse(memberDdbItem);
      if (!parsed.success) {
        throw new DataIntegrityError("Invalid member data");
      }
      return ddbItemToDomain(parsed.data);
    });

    return members;
  }

  findAllStream(): Readable {
    const readableStream = scanIntoReadableStream(this.#ddbDoc, {
      TableName: this.#memberTableName,
    });

    const validationTransform = new Transform({
      objectMode: true,
      transform: (chunk, _encoding, callback) => {
        try {
          const parsed = memberDdbItemSchema.safeParse(chunk);
          if (!parsed.success) {
            throw new DataIntegrityError("Invalid member data");
          }
          const member = ddbItemToDomain(parsed.data);
          callback(null, member);
        } catch (error) {
          this.#logger.error("Streaming Scanでエラー発生", {
            error,
            data: chunk,
          });
          // エラーの場合は場合は処理を止める
          callback(
            error instanceof Error ? error : new Error("Error以外をcatch"),
          );
        }
      },
    });

    return readableStream.pipe(validationTransform);
  }
}
