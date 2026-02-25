import { type Config } from "./configType";

export const config: Config = {
  stageName: "TEST",
  liffId: "2004344687-Z6jenRWY",
  apiUrl: "https://x9c94vfacf.execute-api.ap-northeast-1.amazonaws.com/api", // 開発環境のAPIに接続する際はここをコメントアウトして下記を有効にする
  gtmId: "GTM-XXXXXXX", // テスト環境ではダミーID
  mockedApi: true, // 開発環境のAPIに接続する際はfalseに変更する
  mockedLiff: true,
  mockedApiMode: "FIRST_VISIT_USER",
  playwrightTest: true, // Playwrightでテストを実行するかどうか(その場合mswをplaywright-msw経由で起動するため)
};
