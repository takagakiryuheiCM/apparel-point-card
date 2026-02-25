import { Readable, Writable } from "stream";
import { pipeline } from "stream/promises";
import { describe, expect, test } from "vitest";
import { dateToIsoString } from "./date-util";
import { createJsonToCsvTransformer, jsonToKeyValue } from "./json-util";

describe("jsonToKeyValueのテスト", () => {
  test("[正常系]JSONオブジェクトをKeyValueのstringに変換できる", () => {
    const json = {
      apiKey: "XXXXX",
      pointCardNo: "1000094118291",
      accessSource: "unknown",
      undefinedKey: undefined,
    };

    const expected =
      "apiKey=XXXXX&pointCardNo=1000094118291&accessSource=unknown";
    expect(jsonToKeyValue(json)).toEqual(expected);
  });
});

describe("createJsonToCsvTransformerのテスト", () => {
  test("[正常系]JSON をCSVに変換できる", async () => {
    const dummyDate = new Date();
    const jsonInput = [
      { name: "John", age: 30, registeredAt: dummyDate },
      { name: "Jane", age: 25, city: "New York", country: "USA" },
    ];
    const allowedHeaders = ["name", "age", "city", "registeredAt"];

    // テスト用入出力ストリーム
    const inputStream = Readable.from(jsonInput);

    const outputChunks: string[] = [];
    const outputStream = new Writable({
      write(chunk, _encoding, callback) {
        outputChunks.push(chunk);
        callback();
      },
    });

    // 実行
    await pipeline(
      inputStream,
      createJsonToCsvTransformer({
        headers: allowedHeaders,
      }),
      outputStream,
    );

    // 検証
    const result = outputChunks.join("");
    expect(result).toEqual(`name,age,city,registeredAt
John,30,,${dateToIsoString(dummyDate)}
Jane,25,New York,`);
  });

  test("[正常系]空の入力を正しくハンドリングすること", async () => {
    const inputStream = Readable.from([]);
    const outputChunks: string[] = [];
    const outputStream = new Writable({
      write(chunk, _encoding, callback) {
        outputChunks.push(chunk);
        callback();
      },
    });

    await pipeline(
      inputStream,
      createJsonToCsvTransformer({ headers: ["name", "age"] }),
      outputStream,
    );

    const result = outputChunks.join("");
    expect(result).toEqual("name,age");
  });

  test("[異常系]入力ストリームがエラーをスローした場合、適切にエラーハンドリングできること", async () => {
    const expectedError = new Error("Input Stream error");
    const errorStream = new Readable({
      read() {
        this.emit("error", expectedError);
      },
    });

    const outputStream = new Writable({
      write(_chunk, _encoding, callback) {
        callback();
      },
    });

    await expect(
      pipeline(
        errorStream,
        createJsonToCsvTransformer({ headers: ["name", "age"] }),
        outputStream,
      ),
    ).rejects.toThrowError(expectedError);
  });
});
