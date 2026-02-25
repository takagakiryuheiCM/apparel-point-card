import { Readable } from "stream";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  ScanCommandInput,
} from "@aws-sdk/lib-dynamodb";

/**
 * メモリ効率を考慮してDynamoDB ScanをStreamで読み出しする
 */
export const scanIntoReadableStream = (
  ddbDoc: DynamoDBDocumentClient,
  scanCommandInput: ScanCommandInput,
) => {
  return new DynamoDBReadableStream(ddbDoc, scanCommandInput);
};

class DynamoDBReadableStream extends Readable {
  readonly #ddbDoc: DynamoDBDocumentClient;
  readonly #scanCommandInput: ScanCommandInput;
  #lastEvaluatedKey?: Record<string, unknown>;

  constructor(
    ddbDoc: DynamoDBDocumentClient,
    scanCommandInput: ScanCommandInput,
  ) {
    super({ objectMode: true });
    this.#ddbDoc = ddbDoc;
    this.#scanCommandInput = scanCommandInput;
  }

  // ストリームのコンシューマが処理を続ける限り繰り返し呼び出される
  override async _read(): Promise<void> {
    try {
      const response = await this.#ddbDoc.send(
        new ScanCommand({
          ...this.#scanCommandInput,
          ExclusiveStartKey: this.#lastEvaluatedKey,
        }),
      );
      if (response.Items != null && response.Items.length > 0) {
        for (const item of response.Items) {
          this.push(item);
        }
      }

      this.#lastEvaluatedKey = response.LastEvaluatedKey;

      if (this.#lastEvaluatedKey == null) {
        this.push(null); // ストリームの終了を通知
      }
    } catch (error) {
      this.emit("error", error);
    }
  }
}
