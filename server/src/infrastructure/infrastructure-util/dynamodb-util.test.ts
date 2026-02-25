import { Readable } from "stream";
import {
  DynamoDBDocumentClient,
  ScanCommand,
  ScanCommandInput,
} from "@aws-sdk/lib-dynamodb";
import {
  MockedFunction,
  describe,
  expect,
  test,
  vi,
  beforeEach,
  afterEach,
} from "vitest";
import { scanIntoReadableStream } from "./dynamodb-util";

describe("scanIntoReadableStream", () => {
  let mockedDdbDoc: {
    send: MockedFunction<typeof DynamoDBDocumentClient.prototype.send>;
  };

  beforeEach(() => {
    mockedDdbDoc = {
      send: vi.fn(),
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("正常系: ストリームを返し、データを正しく読み取る", async () => {
    const mockItems = [
      { id: "1", name: "Item 1" },
      { id: "2", name: "Item 2" },
    ];

    mockedDdbDoc.send = vi.fn().mockResolvedValueOnce({
      Items: mockItems,
    });

    const scanInput: ScanCommandInput = { TableName: "TestTable" };
    const stream = scanIntoReadableStream(
      mockedDdbDoc as unknown as DynamoDBDocumentClient,
      scanInput,
    );
    expect(stream).toBeInstanceOf(Readable);

    const data: any[] = [];
    for await (const chunk of stream) {
      data.push(chunk);
    }

    expect(data).toEqual(mockItems);
    expect(mockedDdbDoc.send).toHaveBeenCalledTimes(1);
    expect(mockedDdbDoc.send).toHaveBeenCalledWith(expect.any(ScanCommand));
  });

  test("正常系: 複数回のスキャンでデータを読み取る", async () => {
    const mockItems1 = [{ id: "1", name: "Item 1" }];
    const mockItems2 = [{ id: "2", name: "Item 2" }];

    mockedDdbDoc.send = vi
      .fn()
      .mockResolvedValueOnce({
        Items: mockItems1,
        LastEvaluatedKey: { id: "1" },
      })
      .mockResolvedValueOnce({
        Items: mockItems2,
      });

    const scanInput: ScanCommandInput = { TableName: "TestTable" };
    const stream = scanIntoReadableStream(
      mockedDdbDoc as unknown as DynamoDBDocumentClient,
      scanInput,
    );
    const data: any[] = [];
    for await (const chunk of stream) {
      data.push(chunk);
    }

    expect(data).toEqual([...mockItems1, ...mockItems2]);
    expect(mockedDdbDoc.send).toHaveBeenCalledTimes(2);
  });

  test("正常系: 空のテーブルからデータを読み取る", async () => {
    mockedDdbDoc.send = vi.fn().mockResolvedValueOnce({
      Items: [],
    });

    const scanInput: ScanCommandInput = { TableName: "TestTable" };
    const stream = scanIntoReadableStream(
      mockedDdbDoc as unknown as DynamoDBDocumentClient,
      scanInput,
    );
    const data: any[] = [];
    for await (const chunk of stream) {
      data.push(chunk);
    }

    expect(data).toEqual([]);
    expect(mockedDdbDoc.send).toHaveBeenCalledTimes(1);
  });

  test("異常系: DynamoDBクライアントがエラーをスローする", async () => {
    const mockError = new Error("DynamoDB error");
    mockedDdbDoc.send.mockRejectedValueOnce(mockError);

    const scanInput: ScanCommandInput = { TableName: "TestTable" };
    const stream = scanIntoReadableStream(
      mockedDdbDoc as unknown as DynamoDBDocumentClient,
      scanInput,
    );

    await expect(async () => {
      for await (const _ of stream) {
        // This loop should throw
      }
    }).rejects.toThrow("DynamoDB error");
  });

  test("正常系: スキャン入力パラメータが正しく使用される", async () => {
    mockedDdbDoc.send = vi.fn().mockResolvedValueOnce({
      Items: [],
    });

    const scanInput: ScanCommandInput = {
      TableName: "TestTable",
      FilterExpression: "#status = :status",
      ExpressionAttributeNames: { "#status": "status" },
      ExpressionAttributeValues: { ":status": "active" },
    };

    const stream = scanIntoReadableStream(
      mockedDdbDoc as unknown as DynamoDBDocumentClient,
      scanInput,
    );
    for await (const _ of stream) {
      // Consume the stream
    }

    expect(mockedDdbDoc.send).toHaveBeenCalledWith(
      expect.objectContaining({
        input: expect.objectContaining(scanInput),
      }),
    );
  });
});
