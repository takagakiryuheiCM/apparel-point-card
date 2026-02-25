import {
  GetCommand,
  type DynamoDBDocumentClient,
  PutCommand,
} from "@aws-sdk/lib-dynamodb";
import { z } from "zod";

import { AuthorizationState } from "@/domain/model/authorization-state/authorization-state";
import { AuthorizationStateRepository } from "@/domain/model/authorization-state/authorization-state-repository";
import type { Logger } from "@/domain/support/logger";
import { dateFromUnixTimestamp, dateToUnixTimestamp } from "@/util/date-util";
import { DataIntegrityError, DatabaseError } from "@/util/error-util";

/**
 * DynamoDBへ格納時のスキーマと型
 */
const authorizationStateDdbItemSchema = z.object({
  memberId: z.string(),
  authorizationState: z.string(),
  // DynamoDBのTTLを利用するため、UNIXタイムスタンプが格納される
  authorizationStateExpiredAt: z.number(),
});

type AuthorizationStateDdbItem = z.infer<
  typeof authorizationStateDdbItemSchema
>;

const ddbItemToDomain = (
  ddbItem: AuthorizationStateDdbItem,
): AuthorizationState =>
  new AuthorizationState({
    memberId: ddbItem.memberId,
    authorizationState: ddbItem.authorizationState,
    authorizationStateExpiredAt: dateFromUnixTimestamp(
      ddbItem.authorizationStateExpiredAt,
    ),
  });

export const ddbItemFromDomain = (
  authorizationState: AuthorizationState,
): AuthorizationStateDdbItem => ({
  memberId: authorizationState.memberId,
  authorizationState: authorizationState.authorizationState,
  authorizationStateExpiredAt: dateToUnixTimestamp(
    authorizationState.authorizationStateExpiredAt,
  ),
});

/**
 * リポジトリの実装
 */
type AuthorizationStateRepositoryProps = {
  ddbDoc: DynamoDBDocumentClient;
  authorizationStateTableName: string;
  logger: Logger;
};

export class AuthorizationStateRepositoryImpl
  implements AuthorizationStateRepository
{
  readonly #ddbDoc: DynamoDBDocumentClient;

  readonly #authorizationStateTableName: string;

  readonly #logger: Logger;

  constructor({
    ddbDoc,
    authorizationStateTableName,
    logger,
  }: AuthorizationStateRepositoryProps) {
    this.#ddbDoc = ddbDoc;
    this.#authorizationStateTableName = authorizationStateTableName;
    this.#logger = logger;
  }

  async findByMemberId(memberId: string): Promise<AuthorizationState | null> {
    const { Item: authorizationStateDdbItem } = await this.#ddbDoc.send(
      new GetCommand({
        TableName: this.#authorizationStateTableName,
        Key: {
          memberId,
        },
      }),
    );

    this.#logger.debug("DDBからの取得結果", {
      table: this.#authorizationStateTableName,
      authorizationStateDdbItem,
    });

    if (authorizationStateDdbItem == null) {
      return null;
    }

    const parsed = authorizationStateDdbItemSchema.safeParse(
      authorizationStateDdbItem,
    );

    if (!parsed.success) {
      throw new DataIntegrityError("Invalid authorization state data");
    }

    const entity = ddbItemToDomain(parsed.data);
    return entity;
  }

  async save(authorizationState: AuthorizationState): Promise<undefined> {
    try {
      const authorizationStateDdbItem = ddbItemFromDomain(authorizationState);
      this.#logger.debug("DB登録値", {
        table: this.#authorizationStateTableName,
        authorizationStateDdbItem,
      });
      await this.#ddbDoc.send(
        new PutCommand({
          TableName: this.#authorizationStateTableName,
          Item: authorizationStateDdbItem,
        }),
      );
    } catch (error) {
      throw new DatabaseError(undefined, { cause: error });
    }
  }
}
