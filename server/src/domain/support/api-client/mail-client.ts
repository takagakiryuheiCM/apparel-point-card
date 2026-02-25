/**
 * メール送信の宛先情報
 */
export type MailDestination = {
  /** 宛先メールアドレス */
  to: string;
};

/**
 * メールの内容
 */
export type MailContent = {
  /** 件名 */
  subject: string;
  /** HTML形式の本文 */
  htmlBody: string;
  /** テキスト形式の本文 */
  textBody?: string;
};

export type SendEmailParams = {
  destination: MailDestination;
  content: MailContent;
};

/**
 * メール送信クライアントのインターフェース
 */
export type MailClient = {
  /**
   * メールを送信する
   * @param destination 送信先情報
   * @param content メール内容
   */
  sendEmail(params: SendEmailParams): Promise<void>;
};
