import liff from "@line/liff";
import { LiffCommonProfilePlugin } from "@line/liff-common-profile-plugin";
import LiffMockPlugin from "@line/liff-mock";
import type { ExtendedInit, LiffMockApi } from "@line/liff-mock";
import { useEffect } from "react";
import useSWRImmutable from "swr/immutable";
import { config } from "@/config";

export const useLiff = () => {
  const { data: initialized = false, mutate: setInitialized } =
    useSWRImmutable<boolean>("liffInitialized", null);

  useEffect(() => {
    const init = async () => {
      if (initialized) return;

      if (config.mockedLiff) {
        // LIFF SDKをモックする
        liff.use(new LiffMockPlugin());
      }
      liff.use(new LiffCommonProfilePlugin());

      await liff
        .init({
          liffId: config.liffId,
          withLoginOnExternalBrowser: true,
          mock: config.mockedApi,
        })
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
        .catch((error) => console.log({ error }, "useLiff liff.init() error"));

      await setInitialized(true);
    };

    void init();
  }, [initialized, setInitialized]);

  const idToken = initialized ? liff.getIDToken() ?? undefined : undefined;

  const isLocalOrTest =
    config.stageName === "LOCAL" || config.stageName === "TEST";
  let isInClient = false;
  if (initialized) {
    isInClient = isLocalOrTest ? true : liff.isInClient(); // ローカル・テスト環境場合は開発の都合上`true`を返却し、それ以外の場合は`liff.isInClient()`の結果を返却する。
  }

  return { initialized, idToken, isInClient };
};

declare module "@line/liff" {
  // eslint-disable-next-line @typescript-eslint/consistent-type-definitions
  interface Liff {
    /** `LiffMockPlugin` の型定義 */
    init: ExtendedInit;
    $mock: LiffMockApi;
  }
}
