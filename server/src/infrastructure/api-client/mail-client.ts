import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import {
  MailClient,
  SendEmailParams,
} from "@/domain/support/api-client/mail-client";

export type MailClientProps = {
  sesClient: SESClient;
  fromDomainName: string;
  configurationSetName: string;
};

/**
 * Amazon SESを使用したメール送信クライアントの実装
 */
export class MailClientImpl implements MailClient {
  readonly #sesClient: SESClient;
  readonly #fromDomainName: string;
  readonly #configurationSetName: string;

  constructor({
    sesClient,
    fromDomainName,
    configurationSetName,
  }: MailClientProps) {
    this.#sesClient = sesClient;
    this.#fromDomainName = fromDomainName;
    this.#configurationSetName = configurationSetName;
  }

  async sendEmail({ destination, content }: SendEmailParams): Promise<void> {
    const command = new SendEmailCommand({
      Source: `案件名 <info@${this.#fromDomainName}>`,
      Destination: {
        ToAddresses: [destination.to],
      },
      ConfigurationSetName: this.#configurationSetName,
      Message: {
        Subject: {
          Data: content.subject,
          Charset: "UTF-8",
        },
        Body: {
          // HTMLメール
          Html: {
            Data: content.htmlBody,
            Charset: "UTF-8",
          },
        },
        // テキストメール（HTMLをサポートしないクライアント向け）
        ...(content.textBody != null && {
          Text: {
            Data: content.textBody,
            Charset: "UTF-8",
          },
        }),
      },
    });

    await this.#sesClient.send(command);
  }
}
