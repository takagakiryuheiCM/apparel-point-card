import { Suspense, useEffect } from "react";
import { ErrorBoundary, useErrorBoundary } from "react-error-boundary";
import { BrowserRouter } from "react-router-dom";
import { SWRConfig } from "swr";
import { useLiff } from "./hooks/useLiff";
import { GoogleTagManager } from "@/components/GoogleTagManager";
import { ErrorPresenter } from "@/features/error";
import { ExternalBrowserWarningPage } from "@/features/external-browser-warning";
import { LoadingPage } from "@/features/loading";
import { Router } from "@/routes";
import "./index.css";

export const App = (): JSX.Element => {
  const { initialized, isInClient } = useLiff();
  if (!initialized) return <LoadingPage />;

  // 外部ブラウザで開かれている場合、警告ページを表示
  if (initialized && !isInClient) {
    return <ExternalBrowserWarningPage />;
  }

  return (
    <>
      <SWRConfig
        value={{
          // エラー時にリトライを行わない
          shouldRetryOnError: false,
          // ウィンドウがフォーカスされた時の自動データ取得をOFF
          revalidateOnFocus: false,
          // オンライン復帰時の自動データ取得をOFF
          revalidateOnReconnect: false,
          // アプリ全体でsuspenseはデフォルト有効
          suspense: true,
        }}
      >
        <BrowserRouter>
          <CustomErrorBoundary>
            <Suspense fallback={<LoadingPage />}>
              <GoogleTagManager>
                <Router />
              </GoogleTagManager>
            </Suspense>
          </CustomErrorBoundary>
        </BrowserRouter>
      </SWRConfig>
    </>
  );
};

const CustomErrorBoundary = ({ children }: { children: React.ReactNode }) => {
  return (
    <ErrorBoundary FallbackComponent={ErrorPresenter}>
      <ErrorBoundaryForPromise>{children}</ErrorBoundaryForPromise>
    </ErrorBoundary>
  );
};

/**
 * Promise内で発生したエラーをキャッチするErrorBoundary
 * WARN: このコンポーネントの子要素以外で発生したエラーもキャッチされてしまうので注意が必要です
 */
const ErrorBoundaryForPromise = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { showBoundary } = useErrorBoundary();
  useEffect(() => {
    const onUnhandledRejection = (e: PromiseRejectionEvent) => {
      showBoundary(e.reason);
    };
    window.addEventListener("unhandledrejection", onUnhandledRejection);

    return () =>
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
  }, [showBoundary]);

  return <>{children}</>;
};
