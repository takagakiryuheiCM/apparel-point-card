import { z, ZodFirstPartySchemaTypes } from "zod";
import { logErrorInZod } from "./log-util";
import { isValidDateString } from "@/util/date-util";

/**
 * 日時文字列スキーマ
 */
export const dateStringSchema = z.string().refine(
  (v) => isValidDateString(v),
  (v) => ({
    // cspell: disable-next-line
    message: `${v}は "YYYY-MM-DDTHH:mm:ssZ" (ISO8601形式) ではありません。`,
  }),
);

/**
 * カスタム日時文字列スキーマ
 *
 * @param {string} format フォーマット HHmmなど
 * @returns string
 */
export const buildCustomDateStringSchema = (format: string) =>
  z.string().refine(
    (v) => isValidDateString(v, format),
    (v) => ({
      message: `${v}は ${format} ではありません。`,
    }),
  );

/**
 * 想定外の入力に対して、エラーログを記録しつつ、undefinedに変換するスキーマを作成する
 */
export const makeSafe = (schema: ZodFirstPartySchemaTypes) =>
  schema.or(
    z.any().transform((value, ctx) => {
      logErrorInZod(value, ctx.path);
      return undefined;
    }),
  );
