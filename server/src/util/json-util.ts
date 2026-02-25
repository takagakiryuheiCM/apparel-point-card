export type Json = { [key: string]: unknown };
import { CsvFormatterStream, format, Row } from "@fast-csv/format";
import { dateToIsoString } from "./date-util";

/**
 * JSONをKeyValueの文字列に変換する
 */
export const jsonToKeyValue = (json: Json): string => {
  const keyValue = Object.keys(json)
    .filter((key) => json[key] != null)
    // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
    .map((key) => `${key}=${json[key]}`)
    .join("&");
  return keyValue;
};

/**
 * ReadableStreamで渡されるJSONをCSVに変換する
 */
export const createJsonToCsvTransformer = (options: {
  headers: string[];
}): CsvFormatterStream<Record<string, unknown>, string[]> => {
  return format({
    headers: options.headers,
    alwaysWriteHeaders: true,
    transform: (json: Record<string, unknown>) => {
      const transformedRow = { ...json };
      for (const key in transformedRow) {
        if (transformedRow[key] instanceof Date) {
          // Date型をISO8601形式の文字列に変換
          transformedRow[key] = dateToIsoString(transformedRow[key]);
        }
      }
      return transformedRow as Row;
    },
  });
};
