import { type Config } from "./configType";

export const config: Config = {
  stageName: "STORYBOOK",
  mockedLiff: true,

  /** 以下、storybook起動時には無関係な値 */
  mockedApi: true,
  liffId: "",
  apiUrl: "",
  mockedApiMode: undefined,
  playwrightTest: false,
  gtmId: "",
};
