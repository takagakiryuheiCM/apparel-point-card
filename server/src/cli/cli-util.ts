import type { Logger } from "@/domain/support/logger";
import { chunkArray } from "@/util/array-util";
import {
  BatchWriteCommand,
  DynamoDBDocumentClient,
  PutCommand,
  ScanCommand,
} from "@aws-sdk/lib-dynamodb";
import { config } from "dotenv";

/**
 * AWS本番環境かどうか
 */
export const isStagePrd = (stageName: string) => stageName === "PRD";

/**
 * 環境変数の初期化
 */
export const initEnvVars = (stageName: string) => {
  config({
    path: ".env.cli",
  });
  process.env["STAGE_NAME"] = stageName;
};

// テーブルクリアする
export const deleteAllItems = async ({
  ddbDoc,
  tableName,
  partitionKey,
  sortKey,
  logger,
}: {
  ddbDoc: DynamoDBDocumentClient;
  tableName: string;
  partitionKey: string;
  sortKey?: string;
  logger: Logger;
}): Promise<void> => {
  let hasNext = true;
  while (hasNext) {
    // 全アイテムを取得
    // eslint-disable-next-line no-await-in-loop
    const { Items: items = [] } = await ddbDoc.send(
      new ScanCommand({
        TableName: tableName,
      }),
    );
    const chunkedItems = chunkArray(items, 25);

    // 全アイテムを削除
    // eslint-disable-next-line no-restricted-syntax
    for (const oneItems of chunkedItems) {
      // eslint-disable-next-line no-await-in-loop
      const response = await ddbDoc.send(
        new BatchWriteCommand({
          RequestItems: {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            [tableName]: oneItems.map((item: { [x: string]: any }) => ({
              DeleteRequest: {
                Key: {
                  ...(sortKey != null ? { [sortKey]: item[sortKey] } : {}),
                  [partitionKey]: item[partitionKey],
                },
              },
            })),
          },
        }),
      );

      const unprocessedItems = response.UnprocessedItems;
      if (
        unprocessedItems != null &&
        Object.keys(unprocessedItems).length !== 0
      ) {
        logger.error("BatchWriteItemコマンド実行に失敗", unprocessedItems);
        throw new Error("処理できないアイテムがありました");
      }
    }

    hasNext = items.length > 0;
  }
};

/**
 * 全件データを保存する
 *
 * 不整合があるCSVを取り込んでしまい、登録済みのデータを上書きしないよう1件ずつConditionExpressionを使って重複をチェックしながら登録する
 */
export const saveAllItems = async ({
  ddbDocClient,
  tableName,
  items,
  conditionExpression,
  logger,
}: {
  ddbDocClient: DynamoDBDocumentClient;
  tableName: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: ReadonlyArray<Record<string, any>>;
  logger: Logger;
  conditionExpression?: string;
}) => {
  const itemsCount = items.length;
  let counter = 0;

  // eslint-disable-next-line no-restricted-syntax
  for (const item of items) {
    try {
      // TODO: このコードを案件導入する時には要件に応じて PutCommand を使わない別の方法も検討する
      //
      // [ 考慮ポイント ]
      //
      // ◾️ 処理時間
      // どうしてもLambdaで実行したい、1度で処理するデータ量が多すぎて、取り込み処理が終わらないなどの場合は以下のような対策を検討する
      //
      // - 重複したキーでの上書きが発生することを許容し、BatchWriteItemsで一括処理を行う
      // - TransactWriteItemで条件付き書き込みにする
      // - BatchWriteItemsする前にBatchGetで存在チェックする
      //
      // 参考: https://github.com/classmethod-internal/mach-membership-card-template/issues/164#issuecomment-2185624379

      // eslint-disable-next-line no-await-in-loop
      await ddbDocClient.send(
        new PutCommand({
          TableName: tableName,
          Item: item,
          ConditionExpression: conditionExpression,
        }),
      );
      counter++;
      if (counter % 10000 === 0) {
        // 進捗を見るため、1万件ごとにログ出力する
        logger.debug(`${counter}/${itemsCount}`);
      }
    } catch (error) {
      logger.error("saveAllItemsの処理中にエラーが発生", {
        error,
        counter,
        item,
      });

      throw new Error(
        "saveAllItemsで処理できないアイテムがあり処理を中断しました",
      );
    }
  }
};

/**
 * 登録済みのデータを上書きを気にせずに一括で登録する
 */

export const batchWriteAllItems = async ({
  ddbDocClient,
  tableName,
  items,
  logger,
}: {
  ddbDocClient: DynamoDBDocumentClient;
  tableName: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: ReadonlyArray<Record<string, any>>;
  logger: Logger;
}) => {
  const itemsCount = items.length;
  const itemsCountPerBatch = 25;
  const chunkedItems = chunkArray(items, itemsCountPerBatch);
  let counter = 0;

  // eslint-disable-next-line no-restricted-syntax
  for (const itemsChunk of chunkedItems) {
    // eslint-disable-next-line no-await-in-loop
    const response = await ddbDocClient.send(
      new BatchWriteCommand({
        RequestItems: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          [tableName]: itemsChunk.map((item: any) => ({
            PutRequest: {
              Item: item,
            },
          })),
        },
      }),
    );
    counter += itemsCountPerBatch;
    if (counter % 10000 === 0) {
      // 進捗を見るため、1万件ごとにログ出力する
      logger.debug(`${counter}/${itemsCount}`);
    }

    const unprocessedItems = response.UnprocessedItems;
    if (
      unprocessedItems != null &&
      Object.keys(unprocessedItems).length !== 0
    ) {
      logger.error("BatchWriteItemコマンド実行に失敗", unprocessedItems);
      throw new Error("処理できないアイテムがありました");
    }
  }
};

/**
 * BatchWriteで指定したデータを削除する
 */
export const deleteSpecificItems = async ({
  ddbDocClient,
  tableName,
  partitionKey,
  sortKey,
  items,
  logger,
}: {
  ddbDocClient: DynamoDBDocumentClient;
  tableName: string;
  partitionKey: string;
  sortKey?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  items: ReadonlyArray<Record<string, any>>;
  logger: Logger;
}) => {
  const itemsCount = items.length;
  const itemsCountPerBatch = 25;
  const chunkedItems = chunkArray(items, itemsCountPerBatch);
  let counter = 0;

  // eslint-disable-next-line no-restricted-syntax
  for (const itemsChunk of chunkedItems) {
    // eslint-disable-next-line no-await-in-loop
    const response = await ddbDocClient.send(
      new BatchWriteCommand({
        RequestItems: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          [tableName]: itemsChunk.map((item: { [x: string]: any }) => ({
            DeleteRequest: {
              Key: {
                ...(sortKey != null ? { [sortKey]: item[sortKey] } : {}),
                [partitionKey]: item[partitionKey],
              },
            },
          })),
        },
      }),
    );
    counter += itemsCountPerBatch;
    if (counter % 10000 === 0) {
      // 進捗を見るため、1万件ごとにログ出力する
      logger.debug(`${counter}/${itemsCount}`);
    }

    const unprocessedItems = response.UnprocessedItems;
    if (
      unprocessedItems != null &&
      Object.keys(unprocessedItems).length !== 0
    ) {
      logger.error("BatchWriteItemコマンド実行に失敗", unprocessedItems);
      throw new Error("処理できないアイテムがありました");
    }
  }
};
