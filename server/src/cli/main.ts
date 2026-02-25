import { checkCurrentAwsAccount } from "@classmethod/aws-util";
import { config } from "dotenv";
import inquirer from "inquirer";
import "source-map-support/register";
import { createLargeAmountMemberTestDataTask } from "./task/create-large-amount-member-test-data";
import { deleteLargeAmountMembersNumberTask } from "./task/delete-large-amount-members-number";
import { refreshLocalDdbTablesTask } from "./task/refresh-local-ddb-tables-task";
import { saveLargeAmountMembersNumberTask } from "./task/save-large-amount-members-number";

const tasks = [
  "ローカル環境のDynamoDBテーブルを再構築する" as const,
  "CSVを読み取りメンバーズナンバーテーブルにデータをインサートする" as const,
  "CSVを読み取りメンバーズナンバーテーブルからデータを削除する" as const,
  "テスト用に大量の会員情報を登録する" as const,
] as const;
type Task = (typeof tasks)[number];

const main = async (): Promise<void> => {
  const { currentAwsAccount } = await checkCurrentAwsAccount();
  process.env["STAGE_NAME"] = currentAwsAccount.stageName;

  const name = `タスクを選択。stageName=${currentAwsAccount.stageName},accountId=${currentAwsAccount.accountId}`;
  const taskAnswers = await inquirer.prompt([
    {
      type: "list",
      name,
      choices: tasks,
    },
  ]);
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  const task: Task = taskAnswers[name];

  await inquirer.prompt([
    {
      type: "confirm",
      name: `実行しますか？stageName=${currentAwsAccount.stageName},accountId=${currentAwsAccount.accountId},task=${task}`,
    },
  ]);

  switch (task) {
    case "ローカル環境のDynamoDBテーブルを再構築する": {
      await refreshLocalDdbTablesTask();
      break;
    }
    case "CSVを読み取りメンバーズナンバーテーブルにデータをインサートする": {
      await saveLargeAmountMembersNumberTask();
      break;
    }
    case "CSVを読み取りメンバーズナンバーテーブルからデータを削除する": {
      await deleteLargeAmountMembersNumberTask();
      break;
    }
    case "テスト用に大量の会員情報を登録する": {
      await createLargeAmountMemberTestDataTask();
      break;
    }
    default: {
      throw new Error(`Invalid task. task=${task}`);
    }
  }
};

config({ path: ".env.cli" });

void main();
