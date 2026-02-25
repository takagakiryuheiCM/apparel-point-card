import dayjs from "dayjs";
import customParseFormat from "dayjs/plugin/customParseFormat";
import isBetweenPlugin from "dayjs/plugin/isBetween";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);
dayjs.tz.setDefault("Asia/Tokyo");
dayjs.extend(customParseFormat);
dayjs.extend(isBetweenPlugin);

type UnitType = dayjs.UnitTypeLong;

/**
 * DateをISO8601文字列 (JST) に変換する
 *
 * @param {Date} date Date
 * @returns {string} ISO8601文字列 (JST)
 */
export const dateToIsoString = (date: Date): string =>
  dayjs(date).tz().format("YYYY-MM-DDTHH:mm:ss.SSSZ");

/**
 * ISO8601文字列 (JST) をDateに変換する
 *
 * @param {string} isoStr ISO8601文字列 (JST)
 * @returns {Date} Date
 */
export const dateFromIsoString = (isoStr: string): Date =>
  dayjs(isoStr).tz().toDate();

/**
 * UNIXタイムスタンプをDateに変換する
 *
 * @param {number} unixTimestamp UNIXタイムスタンプ
 * @returns {Date} Date
 */
export const dateFromUnixTimestamp = (unixTimestamp: number): Date =>
  dayjs.unix(unixTimestamp).tz().toDate();

/**
 * DateをUNIXタイムスタンプに変換する
 *
 * @param {Date} Date
 * @returns {number} UNIXタイムスタンプ
 */
export const dateToUnixTimestamp = (date: Date): number =>
  dayjs(date).tz().unix();

/**
 * Dateを指定した日時形式で文字列に変換する
 *
 * @param {Date} date Date
 * @param {string} format 日時文字列形式
 * @returns {string} 日時文字列
 */
export const dateToString = (date: Date, format: string): string =>
  dayjs(date).tz().format(format);

/**
 * 指定した形式の日時文字列をISO8601文字列 (JST) に変換する
 *
 * @param dateStr 日時文字列
 * @param format `dateStr` の形式
 * @returns ISO8601文字列 (JST)
 */
export const dateFromString = (dateStr: string, format: string): Date =>
  dayjs.tz(dateStr, format, "Asia/Tokyo").toDate();

/**
 * 日時文字列が有効かどうか
 *
 * @param {string} dateStr 日時文字列
 * @param {string} format 日時文字列形式
 * @returns {boolean} 形式が有効かどうか
 */
export const isValidDateString = (dateStr: string, format?: string): boolean =>
  dayjs(dateStr, format, true).isValid();

/**
 * targetDateが指定されたstartDateInclusiveとendDateInclusiveの間
 * (targetDateがstartDateInclusiveやendDateInclusiveと同一の場合も含む) の日時かを判定する
 *
 * @param param0.targetDate 判定対象の日時
 * @param param0.startDateInclusive 開始日時
 * @param param0.endDateInclusive 終了日時
 * @returns targetDateがstartDateInclusiveとendDateInclusiveの間 (targetDateがstartDateInclusiveやendDateInclusiveと同一の場合も含む) の場合true。それ以外の場合false
 */
export const isBetweenDates = ({
  targetDate,
  startDateInclusive,
  endDateInclusive,
}: {
  targetDate: Date;
  startDateInclusive: Date;
  endDateInclusive: Date;
}): boolean => {
  // startDateInclusive と endDateInclusive の前後関係が想定外のときは false を返す
  // dayjs の isBetween の引数には、開始日時・終了日時という区別がないため、個別に判定している
  if (startDateInclusive > endDateInclusive) {
    return false;
  }

  return dayjs(targetDate).isBetween(
    startDateInclusive,
    endDateInclusive,
    "millisecond",
    "[]",
  );
};

/**
 * Dateの始端
 */
export const startOfDate = ({
  date,
  unit,
}: {
  date: Date;
  unit: UnitType;
}): Date => dayjs(date).tz().startOf(unit).toDate();

/**
 * Dateの終端
 */
export const endOfDate = ({
  date,
  unit,
}: {
  date: Date;
  unit: UnitType;
}): Date => dayjs(date).tz().endOf(unit).toDate();

/**
 * 指定された単位でDateに加算あるいは減算する
 */
export const addDate = ({
  date,
  value,
  unit,
}: {
  date: Date;
  value: number;
  unit?: Exclude<UnitType, "date"> | undefined;
}): Date => dayjs(date).tz().add(value, unit).toDate();

/**
 * 指定された日付の23:59:59を返却する
 */
export const endOfDay = (date: Date): Date =>
  dayjs(date).tz().endOf("day").toDate();

/**
 * dateAがdateBより前の日時かどうかを返す
 */
export const isBefore = ({
  dateA,
  dateB,
  unit,
}: {
  dateA: Date;
  dateB: Date;
  unit?: UnitType;
}) => dayjs(dateA).tz().isBefore(dateB, unit);

/**
 * dateAがdateBより後の日時かどうかを返す
 */
export const isAfter = ({
  dateA,
  dateB,
  unit,
}: {
  dateA: Date;
  dateB: Date;
  unit?: UnitType;
}) => dayjs(dateA).isAfter(dateB, unit);

/**
 * dateAとdateBがunit単位で同じかを返す
 */
export const isSame = ({
  dateA,
  dateB,
  unit,
}: {
  dateA: Date;
  dateB: Date;
  unit?: UnitType;
}) => dayjs(dateA).tz().isSame(dateB, unit);

/**
 * yyyy/MM/dd HH:mm:ss形式の文字列をISO8601文字列 (JST) に変換する
 *
 * @param {string} jstDateTime
 * @returns {string} ISO8601文字列 (JST)
 */
export const jstDateTimeStringToIsoString = (jstDateTime: string): string =>
  `${jstDateTime.replace(/\//g, "-").replace(" ", "T")}+09:00`;

/**
 * yyyy/MM/dd形式またはyyyyMMdd形式の文字列をISO8601文字列 (JST) に変換する
 *
 * @param {string} jstDate
 * @returns {string} ISO8601文字列 (JST)
 */
export const jstDateStringToIsoString = (jstDate: string): string => {
  const regex = /\//;
  if (regex.test(jstDate)) {
    return `${jstDate.replace(/\//g, "-")}T00:00:00+09:00`;
  }
  return `${`${jstDate.slice(0, 4)}-${jstDate.slice(4, 6)}-${jstDate.slice(
    6,
    8,
  )}`}T00:00:00+09:00`;
};
