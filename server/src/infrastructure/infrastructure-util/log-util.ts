/**
 * zod.transform()内のエラーログ出力に使用する
 *
 * @param value 実際の値
 * @param path ctx.pathを渡す
 */
export const logErrorInZod = (value: unknown, path: (string | number)[]) => {
  // eslint-disable-next-line no-console
  console.warn(
    JSON.stringify({
      message: `${path.join(",")}が不正です`,
      value,
      logLevel: "WARN",
    }),
  );
};
