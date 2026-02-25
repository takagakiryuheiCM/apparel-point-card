import { type Config } from "./configType";

export const config: Config = {
  stageName: "LOCAL",
  liffId: "2004344687-Z6jenRWY",
  apiUrl: "https://58tx6ps6yi.execute-api.ap-northeast-1.amazonaws.com/api", // 開発環境のAPIに接続する際はここをコメントアウトして下記を有効にする
  /* cSpell:disable-next-line */
  gtmId: "GTM-WTXV8ZN7", // TODO: 実際のGTM IDに置き換える
  mockedApi: true, // 開発環境のAPIに接続する際はfalseに変更する
  mockedLiff: true,
  mockedApiMode: "FIRST_VISIT_USER",
  playwrightTest: false, // Playwrightでテストを実行するかどうか(その場合mswをplaywright-msw経由で起動するため)
};
