import { Readable } from "stream";

export type AnalyzableMemberRepository = {
  /**
   * 会員(仮会員 or 本会員)をストリームで受け取り永続化します。
   * @param stream 会員
   * @returns undefinedを返します。
   */
  save(stream: Readable): Promise<undefined>;
};
