import fs from "fs";
import { registerContainer } from "@/di-container/register-container";
import {
  DYNAMODB_CLIENT,
  MEMBERS_NUMBER_TABLE_NAME,
  LOGGER,
} from "@/di-container/service-id";
import type { Logger } from "@/domain/support/logger";
import { csvToJson } from "@/util/csv-util";
import type { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { saveAllItems } from "../cli-util";

/**
 * 大量のメンバーズナンバーをDBに保存する
 */
export const saveLargeAmountMembersNumberTask = async () => {
  if (process.env["STAGE_NAME"] === "PRD") {
    // 本番環境で実行時はこのチェックをコメントアウトする
    throw new Error(
      "本番環境で実行する場合、実行環境チェックをコメントアウトしてください",
    );
  }

  const container = registerContainer({});

  const logger = container.get<Logger>(LOGGER);
  const ddb = container.get<DynamoDBClient>(DYNAMODB_CLIENT);
  const membersNumberTableName = container.get<string>(
    MEMBERS_NUMBER_TABLE_NAME,
  );

  const targetDir = "src/cli/import-csv/";
  // 対象のディレクトリのファイル一覧を取得
  const targetFiles = fs.readdirSync(targetDir);
  const targetCsvFlies = targetFiles.filter((targetFile) =>
    targetFile.endsWith(".csv"),
  );

  for (const targetCsvFile of targetCsvFlies) {
    const csv = fs.readFileSync(targetDir + targetCsvFile).toString();
    const membersNumbers = csvToJson({ csv, header: false }); // 投入するCSVはヘッダー無し
    const membersNumberItems = membersNumbers.map(
      // @ts-expect-error CSVの構造に合わせる
      ([membersNumber]) => ({
        membersNumber,
        unUsedNumber: membersNumber, // 「未使用(UNUSED)」状態の場合はmembersNumberと同じ値を登録
      }),
    );

    // CSVデータのバリデーション
    membersNumberItems.some((item) => {
      if (typeof item.membersNumber !== "string") {
        throw new Error("membersNumberは文字列である必要があります");
      }

      // 12桁の数値のみで構成されているか
      if (!/^\d{12}$/.test(item.membersNumber)) {
        throw new Error(
          `membersNumberは12桁の数値である必要があります: ${item.membersNumber}`,
        );
      }
    });

    // eslint-disable-next-line no-await-in-loop
    await saveAllItems({
      ddbDocClient: ddb,
      tableName: membersNumberTableName,
      items: membersNumberItems,
      conditionExpression: "attribute_not_exists(membersNumber)",
      logger,
    });
  }
};
