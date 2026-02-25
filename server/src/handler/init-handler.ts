import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import {
  NodeHttpHandler,
  NodeHttpHandlerOptions,
} from "@smithy/node-http-handler";
import { captureAWSv3Client } from "aws-xray-sdk";
import type { Container } from "inversify";
import { registerContainer } from "@/di-container/register-container";
import "source-map-support/register";

export const initHandler = (): {
  container: Container;
} => {
  const region = "ap-northeast-1";
  const ddb = captureAWSv3Client(
    new DynamoDBClient({
      region,
      maxAttempts: 5,
      requestHandler: new NodeHttpHandler({
        // @see https://aws.amazon.com/jp/blogs/news/tuning-aws-java-sdk-http-request-settings-for-latency-aware-amazon-dynamodb-applications/
        connectionTimeout: 200, // 初回の TCP 接続（SYN SENT）の試行に十分な値を設定。初回で失敗した場合、2回目の TCP Retransmission を待たずにタイムアウトさせ、別のエンドポイントへと切り替える。
        requestTimeout: 1000, // 1 回あたりの API オペレーションの最大取得サイズ 1 MB の取得に十分な値を設定
      }) as NodeHttpHandlerOptions,
    }),
  );

  const s3 = captureAWSv3Client(
    new S3Client({
      region,
      maxAttempts: 5,
      requestHandler: new NodeHttpHandler({
        connectionTimeout: 200, // 初回の TCP 接続（SYN SENT）の試行に十分な値を設定。初回で失敗した場合、2回目の TCP Retransmission を待たずにタイムアウトさせ、別のエンドポイントへと切り替える。
        requestTimeout: 120000,
      }) as NodeHttpHandlerOptions,
    }),
  );

  const container = registerContainer({ ddb, s3 });

  return { container };
};
