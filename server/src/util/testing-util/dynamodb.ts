import {
  AttributeDefinition,
  CreateTableCommand,
  DeleteTableCommand,
  DynamoDBClient,
  GlobalSecondaryIndex,
  KeySchemaElement,
  ListTablesCommand,
  LocalSecondaryIndex,
} from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { v4 as uuid } from "uuid";

/**
 * ローカルのDynamoDBに接続するクライアントを作成
 */
export const buildLocalDdbClients = (): {
  ddb: DynamoDBClient;
  ddbDoc: DynamoDBDocumentClient;
} => {
  const ddb = new DynamoDBClient({
    endpoint: "http://127.0.0.1:8000",
    region: "us-west-2",
    credentials: {
      accessKeyId: "dummyAccessKeyId",
      secretAccessKey: "dummySecretAccessKey",
    },
  });
  const ddbDoc = DynamoDBDocumentClient.from(ddb);
  return { ddb, ddbDoc };
};

export type RefreshTableParams = {
  ddb: DynamoDBClient;
  tableName: string;
  attributeDefinitions: AttributeDefinition[];
  keySchema: KeySchemaElement[];
  localSecondaryIndexes?: LocalSecondaryIndex[];
  globalSecondaryIndexes?: GlobalSecondaryIndex[];
};

/**
 * 会員テーブル
 */
export const buildMemberTableParams = ({
  ddb,
  memberTableName,
}: {
  ddb: DynamoDBClient;
  memberTableName: string;
}): RefreshTableParams => ({
  ddb,
  tableName: memberTableName,
  attributeDefinitions: [
    {
      AttributeName: "id",
      AttributeType: "S",
    },
  ],
  keySchema: [
    {
      AttributeName: "id",
      KeyType: "HASH",
    },
  ],
});

/**
 * メンバーズナンバーテーブル
 */
export const buildMembersNumberTableParams = ({
  ddb,
  membersNumberTableName,
}: {
  ddb: DynamoDBClient;
  membersNumberTableName: string;
}): RefreshTableParams => ({
  ddb,
  tableName: membersNumberTableName,
  attributeDefinitions: [
    {
      AttributeName: "membersNumber",
      AttributeType: "S",
    },
    {
      AttributeName: "unUsedNumber",
      AttributeType: "S",
    },
  ],
  keySchema: [
    {
      AttributeName: "membersNumber",
      KeyType: "HASH",
    },
  ],
  globalSecondaryIndexes: [
    {
      IndexName: "unUsedNumberIndex",
      KeySchema: [
        {
          AttributeName: "unUsedNumber",
          KeyType: "HASH",
        },
      ],
      Projection: {
        ProjectionType: "ALL",
      },
    },
  ],
});

/**
 * テーブルを削除し再作成する
 *
 * @param params パラメータ
 * @param params.tableName 自動テスト並列実行時にテーブル名が被らないようにUUIDを推奨
 * @returns {void}
 */
export const refreshTable = async ({
  ddb,
  tableName,
  attributeDefinitions,
  keySchema,
  localSecondaryIndexes,
  globalSecondaryIndexes,
}: RefreshTableParams): Promise<void> => {
  const { TableNames: tableNames } = await ddb.send(new ListTablesCommand({}));
  if ((tableNames ?? []).includes(tableName)) {
    await ddb.send(new DeleteTableCommand({ TableName: tableName }));
  }

  await ddb.send(
    new CreateTableCommand({
      TableName: tableName,
      AttributeDefinitions: attributeDefinitions,
      KeySchema: keySchema,
      LocalSecondaryIndexes:
        localSecondaryIndexes ??
        (undefined as unknown as LocalSecondaryIndex[]), // DynamoDB Localの型と実装に相違あり(実際には空配列を許容せずundefinedを許容している)
      GlobalSecondaryIndexes:
        globalSecondaryIndexes ??
        (undefined as unknown as LocalSecondaryIndex[]), // DynamoDB Localの型と実装に相違あり(実際には空配列を許容せずundefinedを許容している)
      BillingMode: "PAY_PER_REQUEST",
    }),
  );
};

export const getRandomIdentifier = (): string => uuid();
