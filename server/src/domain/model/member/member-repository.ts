import { Readable } from "stream";
import type { Member } from "./member";

export type MemberRepository = {
  /**
   * LINEのユーザIDに基づいて会員(仮会員 or 本会員)を検索します。
   * @param id LINEユーザID
   * @returns 検索された会員、見つからない場合はnullを返します。
   */
  findById(id: string): Promise<Member | null>;
  /**
   * 会員(仮会員 or 本会員)を永続化します。
   * @param member 会員
   * @returns undefinedを返します。
   */
  save(member: Member): Promise<undefined>;
  /**
   * 全ての会員(仮会員 or 本会員)を取得します。
   * @returns 全ての会員を返します。
   */
  findAll(): Promise<Member[]>;

  /**
   * 全ての会員(仮会員 or 本会員)をストリームで読み出します。
   * @returns Readable
   */
  findAllStream(): Readable;
};
