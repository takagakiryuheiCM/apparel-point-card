import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { RefreshTableParams } from "../dynamodb";

/**
 * 認可状態テーブル
 */
export const buildAuthorizationStateTableParams = ({
  ddb,
  authorizationStateTableName,
}: {
  ddb: DynamoDBClient;
  authorizationStateTableName: string;
}): RefreshTableParams => ({
  ddb,
  tableName: authorizationStateTableName,
  attributeDefinitions: [
    {
      AttributeName: "memberId",
      AttributeType: "S",
    },
  ],
  keySchema: [
    {
      AttributeName: "memberId",
      KeyType: "HASH",
    },
  ],
});
