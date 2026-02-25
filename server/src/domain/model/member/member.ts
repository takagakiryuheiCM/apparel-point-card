/**
 * 本会員
 */
export type OfficialMemberProps = {
  id: string;
  membersNumber: string;
  issuedAt: Date;
  registeredAt: Date;
  customerCode: string;
};
export class OfficialMember {
  /**
   * LINEのユーザID
   *
   * @example 'Ub89fd0cfa747bf4f897980373b63c59a'
   */
  readonly id: string;

  /**
   * バーコード表示するメンバーズナンバー
   *
   * @example '3000021447577'
   */
  readonly membersNumber: string;

  /**
   * 会員ステータス
   *
   * @example 'OFFICIAL'
   */
  readonly status = MemberStatuses.OFFICIAL;

  /**
   * 会員証発行日時
   *
   * @example 'new Date('2021-01-01T00:00:00.000Z')'
   */
  readonly issuedAt: Date;

  /**
   * 本会員登録日時
   *
   * @example 'new Date('2021-01-01T00:00:00.000Z')'
   */
  readonly registeredAt: Date;

  /**
   * 顧客コード
   *
   * @example '374638'
   */
  readonly customerCode: string;

  /**
   * TODO: テンプレートではクライアントクレデンシャルフローでのサーバー間認証を想定し、顧客情報毎にトークンを保持していません。
   *       認可コードフローなど会員管理システム側との認証方法次第では、会員情報にアクセストークン/リフレッシュトークンを持たせる必要があります。
   */

  constructor({
    id,
    membersNumber,
    issuedAt,
    registeredAt,
    customerCode,
  }: OfficialMemberProps) {
    this.id = id;
    this.membersNumber = membersNumber;
    this.issuedAt = issuedAt;
    this.registeredAt = registeredAt;
    this.customerCode = customerCode;
  }
}

/**
 * 仮会員
 */
export type TemporaryMemberProps = {
  id: string;
  membersNumber: string;
  issuedAt: Date;
};
export class TemporaryMember {
  /**
   * LINEのユーザID
   *
   * @example 'Ub89fd0cfa747bf4f897980373b63c59a'
   */
  readonly id: string;

  /**
   * バーコード表示するメンバーズナンバー
   *
   * @example '3000021447577'
   */
  readonly membersNumber: string;

  /**
   * 会員ステータス
   *
   * @example 'TEMPORARY'
   */
  readonly status = MemberStatuses.TEMPORARY;

  /**
   * 会員証発行日時
   *
   * @example 'new Date('2021-01-01T00:00:00.000Z')'
   */
  readonly issuedAt: Date;

  constructor({ id, membersNumber, issuedAt }: TemporaryMemberProps) {
    this.id = id;
    this.membersNumber = membersNumber;
    this.issuedAt = issuedAt;
  }

  completeRegistration({
    customerCode,
  }: {
    customerCode: string;
  }): OfficialMember {
    return new OfficialMember({
      ...this,
      registeredAt: new Date(),
      customerCode,
    });
  }

  /**
   * 既存の本会員と統合する
   */
  integrate({
    membersNumber,
    customerCode,
  }: {
    membersNumber: string;
    customerCode: string;
  }) {
    return new OfficialMember({
      ...this,
      membersNumber,
      customerCode,
      registeredAt: new Date(),
    });
  }
}

export type Member = TemporaryMember | OfficialMember;

/**
 * 会員の性別
 * DBでは扱わないが、変化してしまうとFE側が困るので定義
 */
export const Genders = {
  MALE: "MALE",
  FEMALE: "FEMALE",
  NOT_SET: "NOT_SET",
} as const;
export type Gender = (typeof Genders)[keyof typeof Genders];

/**
 * 会員ステータス
 */
export const MemberStatuses = {
  OFFICIAL: "OFFICIAL",
  TEMPORARY: "TEMPORARY",
} as const;
export type MemberStatus = (typeof MemberStatuses)[keyof typeof MemberStatuses];
