import { describe, expect, test } from "vitest";
import { isEmptyObject } from "./object";

describe("object", () => {
  describe("isEmptyObject", () => {
    test("[正常系]オブジェクトが空の場合、trueを返すこと", () => {
      const obj = {};
      expect(isEmptyObject(obj)).toBe(true);
    });

    test("[正常系]オブジェクトが空でない場合、falseを返すこと", () => {
      const obj = { name: "John", age: 30 };
      expect(isEmptyObject(obj)).toBe(false);
    });
  });
});
