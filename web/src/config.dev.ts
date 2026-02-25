import { type Config } from "./configType";

export const config: Config = {
  stageName: "DEV",
  liffId: "2004344687-O6Dnd8ml",
  apiUrl: "https://58tx6ps6yi.execute-api.ap-northeast-1.amazonaws.com/api",
  /* cSpell:disable-next-line */
  gtmId: "GTM-WTXV8ZN7",
  mockedApi: false, // APIに接続せずモックを利用する場合はtrueに変更する
  mockedLiff: true,
  mockedApiMode: "FIRST_VISIT_USER",
  playwrightTest: false,
};
