import {
  type PlaywrightTestConfig,
  devices,
  defineConfig,
} from "@playwright/test";

const config: PlaywrightTestConfig = {
  globalSetup: require.resolve("./global-setup"),
  globalTeardown: require.resolve("./global-teardown"),
  use: {
    trace: "retain-on-failure",
    actionTimeout: 20000, // LOCAL を対象とする E2E テストは10000では短すぎる[ms]
  },
  retries: 0,
  expect: {
    timeout: 20000, // アサーションのタイムアウト[ms]
  },
  timeout: 120000, // 1つのテストあたりのタイムアウト[ms]
  testMatch: "src/**",
  projects: [
    // 対象: LINEミニアプリ
    {
      name: "Mobile Chrome",
      use: {
        ...devices["Pixel 5"],
      },
      // テスト除外対象
      testIgnore: ["**/tsc-cache/**"],
    },
    {
      name: "Mobile Safari",
      use: {
        ...devices["iPhone 15"],
      },
      // テスト除外対象
      testIgnore: ["**/tsc-cache/**"],
    },
  ],
};

// eslint-disable-next-line import/no-default-export
export default defineConfig(config);
