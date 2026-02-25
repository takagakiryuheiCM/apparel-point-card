import { registerContainer } from "@/di-container/register-container";
import {
  DYNAMODB_CLIENT,
  MEMBER_TABLE_NAME,
  MEMBERS_NUMBER_TABLE_NAME,
  LOGGER,
} from "@/di-container/service-id";
import type { Logger } from "@/domain/support/logger";
import {
  buildMemberTableParams,
  buildMembersNumberTableParams,
  refreshTable,
} from "@/util/testing-util/dynamodb";
import type { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { config } from "dotenv";

/**
 * ローカル環境のDynamoDBテーブルを（再）作成する
 */
export const refreshLocalDdbTablesTask = async () => {
  if (!(process.env["STAGE_NAME"] === "LOCAL")) {
    // 誤ってAWS環境に実行しないようにする
    throw new Error("ローカル環境向け以外の状態では実行できません。");
  }

  const container = registerContainer({});

  const logger = container.get<Logger>(LOGGER);
  const ddb = container.get<DynamoDBClient>(DYNAMODB_CLIENT);
  const memberTableName = container.get<string>(MEMBER_TABLE_NAME);
  const membersNumberTableName = container.get<string>(
    MEMBERS_NUMBER_TABLE_NAME,
  );

  await Promise.all([
    refreshTable(
      buildMemberTableParams({
        ddb,
        memberTableName,
      }),
    ),
    refreshTable(
      buildMembersNumberTableParams({
        ddb,
        membersNumberTableName,
      }),
    ),
  ]);

  logger.info("完了");
};

if (process.env["RUN"] === "true") {
  config();

  // eslint-disable-next-line @typescript-eslint/no-floating-promises
  refreshLocalDdbTablesTask();
}
