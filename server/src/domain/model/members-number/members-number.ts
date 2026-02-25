export type MembersNumberProps = {
  membersNumber: string;
  unUsedNumber?: string;
};
export class MembersNumber {
  /**
   * バーコード表示するメンバーズナンバー
   *
   * @example '3000021447577'
   */
  readonly membersNumber: string;

  /**
   * unUsedNumber(使用状況)
   * 未使用：membersNumber
   * 使用済み：unUsedNumber項目が存在しない
   * @example '3000021447577'| undefined
   */
  readonly unUsedNumber?: string;

  constructor({ membersNumber, unUsedNumber }: MembersNumberProps) {
    this.membersNumber = membersNumber;
    if (typeof unUsedNumber !== "undefined") {
      this.unUsedNumber = unUsedNumber;
    }
  }
}
