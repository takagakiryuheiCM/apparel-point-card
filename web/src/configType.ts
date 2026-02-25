export type Config = {
  stageName: "DEV" | "STG" | "PRD" | "LOCAL" | "TEST" | "STORYBOOK";
  liffId: string;
  apiUrl: string; // LINEミニアプリバックエンドのエンドポイント
  gtmId: string; // Google Tag Manager ID
  mockedApi: boolean; // mswでモックするかどうか
  mockedLiff: boolean; // LIFFをモックするかどうか
  mockedApiMode: // mswのモックレスポンスをどのようにするか
  undefined | "FIRST_VISIT_USER";
  playwrightTest: boolean; // Playwrightでテストを実行するかどうか(その場合mswをplaywright-msw経由で起動するため)
};
