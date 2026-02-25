import { ReporterDescription, defineConfig, devices } from "@playwright/test";

export default defineConfig({
  // snapshotテストのみ実行
  testMatch: `**\/*.snapshot.test.ts`,
  // テストを並列で実施
  fullyParallel: true,
  // CI環境での .only を禁止
  forbidOnly: !!process.env.CI,
  //　リトライ回数 CI環境では2回、それ以外は0回
  retries: process.env.CI ? 2 : 0,
  // レポートの設定 CI環境ではなし、それ以外はhtml形式で出力
  reporter: process.env.CI ? undefined : [["html", { open: "never" }]],
  use: {
    trace: process.env.CI ? "on-first-retry" : "on",
    video: process.env.CI ? "on-first-retry" : "on",
  },
  projects: [
    {
      name: "Pixel 4",
      use: {
        browserName: "chromium",
        ignoreHTTPSErrors: true,
        ...devices["Pixel 4"],
      },
    },
  ],

  /* Run your local dev server before starting the tests */
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://127.0.0.1:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});
