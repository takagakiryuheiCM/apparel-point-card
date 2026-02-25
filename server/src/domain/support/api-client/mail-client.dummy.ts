import { MailClient, SendEmailParams } from "./mail-client";

export class MailClientDummy implements MailClient {
  async sendEmail(_: SendEmailParams): Promise<void> {
    return;
  }
}
