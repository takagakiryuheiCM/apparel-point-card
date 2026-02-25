import { MailContent } from "@/domain/support/api-client/mail-client";

export const createMailTemplate = (): MailContent => {
  return {
    subject: "会員登録が完了しました。",
    htmlBody: `
    <!DOCTYPE html>
    <html lang="ja">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>会員登録完了</title>
      </head>
      <body style="margin:0;padding:0;background:#f5f7fb;font-family:-apple-system,BlinkMacSystemFont,,Helvetica,Arial,'Noto Sans JP','Hiragino Kaku Gothic ProN','Meiryo',sans-serif;">
        <table role="presentation"  cellpadding="0" border="0" align="center" width="100%" style="background:#f5f7fb;">
          <tr>
            <td>
              <table role="presentation"  cellpadding="0" border="0" align="center" width="600" style="max-width:600px;margin:24px auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 10px rgba(16,24,40,0.06);">
                <tr>
                  <td style="padding:20px 24px;background:#0f172a;color:#ffffff;">
                    <div style="font-size:16px;font-weight:600;">会員サイト</div>
                  </td>
                </tr>
                <tr>
                  <td style="padding:28px 24px;color:#0f172a;">
                    <h1 style="margin:0 0 12px 0;font-size:20px;line-height:1.4;">会員登録が完了しました</h1>
                    <p style="margin:0 0 16px 0;color:#475569;font-size:14px;line-height:1.8;">
                      ご登録ありがとうございます。以下のボタンからログインしてご利用を開始できます。
                    </p>
                    <table role="presentation"  cellpadding="0" border="0" style="margin:20px 0;">
                      <tr>
                        <td align="center" style="border-radius:8px;">
                          <a href="#" style="display:inline-block;padding:12px 20px;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;border-radius:8px;">ログインする</a>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:8px 0 0 0;color:#64748b;font-size:12px;">このメールに心当たりがない場合は破棄してください。</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>
        `,
    textBody: `
    会員サイト

    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    会員登録が完了しました

    ご登録ありがとうございます。
    以下のリンクからログインしてご利用を開始できます。

    [ログインはこちら]

    ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

    このメールに心当たりがない場合は破棄してください。
        `,
  };
};
