import { OAuth2ClientImpl } from "./oauth2-client";

// 手動でテストするためのテストコードなので、基本的にSKIPします
describe.skip("OAuth2クライアントのテスト", () => {
  const client = new OAuth2ClientImpl({
    oauth2ClientId: "PUT_YOUR_CLIENT_ID",
    oauth2ClientSecret: "PUT_YOUR_CLIENT_SECRET",
    redirectUri: "https://localhost:3000",
    oauth2AuthorizationEndpointUrl: "https://github.com/login/oauth/authorize",
    oauth2TokenEndpointUrl: "https://github.com/login/oauth/access_token",
  });

  it("[正常系]アクセストークンを取得できること", async () => {
    const code = "PUT_YOUR_CODE_HERE";
    const { accessToken } = await client.fetchAccessToken({ code });
    expect(accessToken).toBeTruthy();
  });
});
