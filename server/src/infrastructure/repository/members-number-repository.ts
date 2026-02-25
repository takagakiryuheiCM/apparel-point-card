import { ConditionalCheckFailedException } from "@aws-sdk/client-dynamodb";
import {
  type DynamoDBDocumentClient,
  ScanCommand,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";
import { z } from "zod";
import { MembersNumber } from "@/domain/model/members-number/members-number";
import {
  AlreadyUsedMembersNumberError,
  MembersNumberRepository,
  NotFoundUnusedMembersNumberError,
} from "@/domain/model/members-number/members-number-repository";
import type { Logger } from "@/domain/support/logger";
import { isEmptyArray } from "@/util/array-util";
import { DataIntegrityError } from "@/util/error-util";

/**
 * DynamoDBへ格納時のスキーマと型
 */
const membersNumberDdbItemSchema = z.object({
  membersNumber: z.string(),
  unUsedNumber: z.string().optional(),
});
type MembersNumberDdbItem = z.infer<typeof membersNumberDdbItemSchema>;

export const ddbItemsToDomain = (
  membersNumberDdbItems: MembersNumberDdbItem[],
): MembersNumber[] =>
  membersNumberDdbItems.map(
    (membersNumberDdbItem) =>
      new MembersNumber({
        membersNumber: membersNumberDdbItem.membersNumber,
        unUsedNumber: membersNumberDdbItem.unUsedNumber,
      }),
  );

export const ddbItemFromDomain = (
  membersNumber: MembersNumber,
): MembersNumberDdbItem => ({
  membersNumber: membersNumber.membersNumber,
  unUsedNumber: membersNumber.unUsedNumber,
});
/**
 * リポジトリの実装
 */
type MembersNumberRepositoryProps = {
  ddbDoc: DynamoDBDocumentClient;
  membersNumberTableName: string;
  logger: Logger;
};

export class MembersNumberRepositoryImpl implements MembersNumberRepository {
  readonly #ddbDoc: DynamoDBDocumentClient;

  readonly #membersNumberTableName: string;

  readonly #logger: Logger;

  constructor({
    ddbDoc,
    membersNumberTableName,
    logger,
  }: MembersNumberRepositoryProps) {
    this.#ddbDoc = ddbDoc;
    this.#membersNumberTableName = membersNumberTableName;
    this.#logger = logger;
  }

  /**
   * リポジトリから未使用のメンバーズナンバーを数十件取得する
   */
  async findSomeUnused(): Promise<MembersNumber[]> {
    const LIMIT = 30;
    const { Items: items } = await this.#ddbDoc.send(
      new ScanCommand({
        TableName: this.#membersNumberTableName,
        IndexName: "unUsedNumberIndex",
        Limit: LIMIT,
      }),
    );

    this.#logger.debug("DDBからの取得結果", { items });
    if (items == null || isEmptyArray(items)) {
      throw new NotFoundUnusedMembersNumberError();
    }

    const membersNumbersDdbItems = items.map((item) => {
      const parsed = membersNumberDdbItemSchema.safeParse(item);
      if (!parsed.success) {
        throw new DataIntegrityError("Invalid membersNumber data");
      }
      return parsed.data;
    });
    const membersNumbers = ddbItemsToDomain(membersNumbersDdbItems);

    return membersNumbers;
  }

  async updateOnlyUnused(membersNumber: MembersNumber): Promise<undefined> {
    try {
      const membersNumberDdbItem = ddbItemFromDomain(membersNumber);
      this.#logger.debug("DB登録値", membersNumberDdbItem);
      await this.#ddbDoc.send(
        new PutCommand({
          TableName: this.#membersNumberTableName,
          Item: membersNumber,
          ConditionExpression: "#unUsedNumber = :unUsedNumber",
          ExpressionAttributeNames: {
            "#unUsedNumber": "unUsedNumber",
          },
          ExpressionAttributeValues: {
            ":unUsedNumber": membersNumber.membersNumber,
          },
        }),
      );
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) {
        this.#logger.info("メンバーズナンバーの重複払い出しを回避", {
          membersNumber,
        });
        throw new AlreadyUsedMembersNumberError();
      }

      this.#logger.error(
        "会員番号マスタ更新処理で予期せぬエラー発生",
        error as Error,
      );
      throw error;
    }
  }

  async issue(): Promise<MembersNumber> {
    const unusedMembersNumbers = await this.findSomeUnused();

    for (const membersNumber of unusedMembersNumbers) {
      const usedMembersNumber = new MembersNumber({
        membersNumber: membersNumber.membersNumber,
      });

      try {
        await this.updateOnlyUnused(usedMembersNumber);
        return usedMembersNumber;
      } catch (error) {
        if (error instanceof AlreadyUsedMembersNumberError) {
          continue;
        }
        throw error;
      }
    }
    throw new NotFoundUnusedMembersNumberError();
  }
}
