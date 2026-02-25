import { expect, test } from "vitest";

import {
  addDate,
  dateFromIsoString,
  dateFromString,
  dateFromUnixTimestamp,
  dateToIsoString,
  dateToString,
  dateToUnixTimestamp,
  endOfDate,
  isAfter,
  isBefore,
  isBetweenDates,
  isSame,
  isValidDateString,
  jstDateStringToIsoString,
  jstDateTimeStringToIsoString,
  startOfDate,
} from "./date-util";

test("JSTのISO文字列をDateに変換し、またISO文字列に変換すると、同じ文字列になる", () => {
  const date = dateFromIsoString("2022-04-01T10:00:00.000+09:00");
  expect(dateToIsoString(date)).toBe("2022-04-01T10:00:00.000+09:00");
});

test("UTCのISO文字列をDateに変換し、またISO文字列に戻すと、プラス9時間の文字列になる", () => {
  const date = dateFromIsoString("2022-04-01T10:00:00Z");
  expect(dateToIsoString(date)).toBe("2022-04-01T19:00:00.000+09:00");
});

test('JSTのISO文字列を"YYYY/MM/DD HH:mm:ss"形式に変換する', () => {
  const date = dateFromIsoString("2022-04-01T10:00:00+09:00");
  const dateStr = dateToString(date, "YYYY/MM/DD HH:mm:ss");
  expect(dateStr).toBe("2022/04/01 10:00:00");
});

test('"YYYY/MM/DD HH:mm:ss"形式の日時文字列をDateに変換し、また日時文字列に経関すると、同じ文字列になる', () => {
  const format = "YYYY/MM/DD HH:mm:ss";
  const date = dateFromString("2022/04/01 10:00:00", format);
  expect(dateToString(date, format)).toBe("2022/04/01 10:00:00");
});

test("存在する日付文字列が有効であることを確認する", () => {
  expect(isValidDateString("2022-04-01", "YYYY-MM-DD")).toBe(true);
});

test("存在しない日付文字列が無効であることを確認する", () => {
  expect(isValidDateString("2022-02-29", "YYYY-MM-DD")).toBe(false);
});

test("startDateInclusive < targetDate < endDateInclusive の場合、isBetweenはtrueを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220401", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220301", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220430", "YYYYMMDD"),
    }),
  ).toBe(true);
});

test("startDateInclusive == targetDate < endDateInclusive の場合、isBetweenはtrueを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220301", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220301", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220430", "YYYYMMDD"),
    }),
  ).toBe(true);
});

test("startDateInclusive < targetDate == endDateInclusive の場合、isBetweenはtrueを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220430", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220301", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220430", "YYYYMMDD"),
    }),
  ).toBe(true);
});

test("startDateInclusive == targetDate == endDateInclusive の場合、isBetweenはtrueを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220401", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220401", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220401", "YYYYMMDD"),
    }),
  ).toBe(true);
});

test("targetDate < startDateInclusive < endDateInclusive の場合、isBetweenはfalseを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220228", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220301", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220430", "YYYYMMDD"),
    }),
  ).toBe(false);
});

test("startDateInclusive < endDateInclusive < targetDate  の場合、isBetweenはfalseを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220501", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220301", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220430", "YYYYMMDD"),
    }),
  ).toBe(false);
});

test("endDateInclusive < targetDate < startDateInclusive  の場合、isBetweenはfalseを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220401", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220430", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220301", "YYYYMMDD"),
    }),
  ).toBe(false);
});

test("endDateInclusive == targetDate < startDateInclusive  の場合、isBetweenはfalseを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220301", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220430", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220301", "YYYYMMDD"),
    }),
  ).toBe(false);
});

test("endDateInclusive < targetDate == startDateInclusive  の場合、isBetweenはfalseを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220430", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220430", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220301", "YYYYMMDD"),
    }),
  ).toBe(false);
});

test("endDateInclusive < targetDate == startDateInclusive  の場合、isBetweenはfalseを返す", () => {
  expect(
    isBetweenDates({
      targetDate: dateFromString("20220430", "YYYYMMDD"),
      startDateInclusive: dateFromString("20220430", "YYYYMMDD"),
      endDateInclusive: dateFromString("20220301", "YYYYMMDD"),
    }),
  ).toBe(false);
});

test("日時の始端を取得する", () => {
  expect(
    dateToIsoString(
      startOfDate({
        date: dateFromIsoString("2022-04-01T10:00:00+09:00"),
        unit: "date",
      }),
    ),
  ).toBe("2022-04-01T00:00:00.000+09:00");
});

test("日時の終端を取得する", () => {
  expect(
    dateToIsoString(
      endOfDate({
        date: dateFromIsoString("2022-04-01T10:00:00+09:00"),
        unit: "date",
      }),
    ),
  ).toBe("2022-04-01T23:59:59.999+09:00");
});

test("日付を翌日にする", () => {
  expect(
    dateToIsoString(
      addDate({
        date: dateFromIsoString("2022-04-01T10:00:00+09:00"),
        value: 1,
        unit: "day",
      }),
    ),
  ).toBe("2022-04-02T10:00:00.000+09:00");
});

test("日付を前日にする", () => {
  expect(
    dateToIsoString(
      addDate({
        date: dateFromIsoString("2022-04-01T10:00:00+09:00"),
        value: -1,
        unit: "day",
      }),
    ),
  ).toBe("2022-03-31T10:00:00.000+09:00");
});

test("dateA < dateB の場合、isBefore は true を返す", () => {
  expect(
    isBefore({
      dateA: dateFromIsoString("2022-04-01T10:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T11:00:00+09:00"),
    }),
  ).toBe(true);
});

test("dateA === dateB の場合、isBefore は false を返す", () => {
  expect(
    isBefore({
      dateA: dateFromIsoString("2022-04-01T10:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T10:00:00+09:00"),
    }),
  ).toBe(false);
});

test("dateA > dateB の場合、isBefore は false を返す", () => {
  expect(
    isBefore({
      dateA: dateFromIsoString("2022-04-01T11:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T10:00:00+09:00"),
    }),
  ).toBe(false);
});

test("dateA < dateB の場合、isAfter は false を返す", () => {
  expect(
    isAfter({
      dateA: dateFromIsoString("2022-04-01T10:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T11:00:00+09:00"),
    }),
  ).toBe(false);
});

test("dateA === dateB の場合、isAfter は false を返す", () => {
  expect(
    isAfter({
      dateA: dateFromIsoString("2022-04-01T10:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T10:00:00+09:00"),
    }),
  ).toBe(false);
});

test("dateA > dateB の場合、isAfter は true を返す", () => {
  expect(
    isAfter({
      dateA: dateFromIsoString("2022-04-01T11:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T10:00:00+09:00"),
    }),
  ).toBe(true);
});

test("dateA < dateB の場合、isSame は false を返す", () => {
  expect(
    isSame({
      dateA: dateFromIsoString("2022-04-01T10:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T11:00:00+09:00"),
    }),
  ).toBe(false);
});

test("dateA === dateB の場合、isSame は true を返す", () => {
  expect(
    isSame({
      dateA: dateFromIsoString("2022-04-01T10:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T10:00:00+09:00"),
    }),
  ).toBe(true);
});

test("dateA >dateB の場合、isSame は false を返す", () => {
  expect(
    isSame({
      dateA: dateFromIsoString("2022-04-01T11:00:00+09:00"),
      dateB: dateFromIsoString("2022-04-01T10:00:00+09:00"),
    }),
  ).toBe(false);
});

test("yyyy/MM/dd HH:mm:ss形式の文字列を、ISOStringの形式に変更されること", () => {
  expect(jstDateTimeStringToIsoString("2022/04/01 10:00:00")).toBe(
    "2022-04-01T10:00:00+09:00",
  );
});

test("yyyy/MM/dd形式の文字列を、ISOStringの形式に変更されること", () => {
  expect(jstDateStringToIsoString("2022/04/01")).toBe(
    "2022-04-01T00:00:00+09:00",
  );
});

test("yyyyMMdd形式の文字列を、ISOStringの形式に変更されること", () => {
  expect(jstDateStringToIsoString("20220401")).toBe(
    "2022-04-01T00:00:00+09:00",
  );
});

test("UNIXタイムスタンプをDate型に変換できる", () => {
  const date = dateFromUnixTimestamp(1719906108);
  expect(date).toEqual(new Date("2024-07-02T16:41:48+09:00"));
});

test("Date型をUNIXタイムスタンプに変換できる", () => {
  const unixTimestamp = dateToUnixTimestamp(
    new Date("2024-07-02T16:41:48+09:00"),
  );
  expect(unixTimestamp).toEqual(1719906108);
});
