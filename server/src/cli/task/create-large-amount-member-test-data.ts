import { registerContainer } from "@/di-container/register-container";
import {
  DYNAMODB_CLIENT,
  MEMBER_TABLE_NAME,
  LOGGER,
} from "@/di-container/service-id";
import { memberDummyFrom } from "@/domain/model/member/member.dummy";
import type { Logger } from "@/domain/support/logger";
import { ddbItemFromDomain } from "@/infrastructure/repository/member-repository";
import type { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import inquirer from "inquirer";
import { batchWriteAllItems } from "../cli-util";

// Config
const TOTAL_MEMBERS_COUNT = 1_000_000;

/**
 * 大量の会員情報をDBに保存する
 */
export const createLargeAmountMemberTestDataTask = async () => {
  const stageName = process.env["STAGE_NAME"];
  if (stageName === "PRD") {
    throw new Error("本番環境では実行できません");
  }

  const container = registerContainer({});

  const logger = container.get<Logger>(LOGGER);
  const ddb = container.get<DynamoDBClient>(DYNAMODB_CLIENT);
  const memberTableName = container.get<string>(MEMBER_TABLE_NAME);

  // テーブル名の確認
  await inquirer.prompt([
    {
      type: "confirm",
      name: `環境名：${stageName ?? "未指定"}, テーブル名: ${memberTableName} にテストデータを登録してもよろしいですか？`,
    },
  ]);

  const members = Array.from({ length: TOTAL_MEMBERS_COUNT }, () =>
    ddbItemFromDomain(memberDummyFrom()),
  );

  await batchWriteAllItems({
    ddbDocClient: ddb,
    tableName: memberTableName,
    items: members,
    logger,
  });
};
