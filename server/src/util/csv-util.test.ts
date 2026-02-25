import { describe, expect, test } from "vitest";
import { csvToJson, jsonToCsv } from "./csv-util";

describe("csv-util", () => {
  describe("jsonToCsvのテスト", () => {
    test("[正常系]jsonがcsvに変換できる", () => {
      const json = [
        {
          id: "1",
          name: "John",
          age: "20",
        },
        {
          id: "2",
          name: "Smith",
          age: "30",
        },
      ];

      const expected = "id,name,age\r\n1,John,20\r\n2,Smith,30";
      expect(jsonToCsv(json)).toEqual(expected);
    });

    test("[正常系]jsonが空配列の場合はundefinedが返却される", () => {
      expect(jsonToCsv([])).toEqual(undefined);
    });
  });

  describe("csvToJsonのテスト", () => {
    test("[正常系]csv(ヘッダーあり)がjsonに変換できる", () => {
      const csv = "id,name,age\r\n1,John,20\r\n2,Smith,30";

      const expected = [
        {
          id: "1",
          name: "John",
          age: "20",
        },
        {
          id: "2",
          name: "Smith",
          age: "30",
        },
      ];
      expect(csvToJson({ csv, header: true })).toEqual(expected);
    });

    test("[正常系]csv(ヘッダーなし)がjsonに変換できる", () => {
      const csv = "1,John,20\r\n2,Smith,30";

      const expected = [
        ["1", "John", "20"],
        ["2", "Smith", "30"],
      ];
      expect(csvToJson({ csv, header: false })).toEqual(expected);
    });
  });
});
