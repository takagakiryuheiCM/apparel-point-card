import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { HelmetProvider } from "react-helmet-async";
import { BrowserRouter } from "react-router-dom";
import { useLiff } from "@/hooks/useLiff";

type PageTestWrapperProps = {
  children: React.ReactNode;
};
export const PageTestWrapper = ({ children }: PageTestWrapperProps) => {
  const { initialized } = useLiff();

  if (!initialized) return <div data-testid="PageTestWrapperLoading" />;

  return (
    <HelmetProvider>
      <ErrorBoundary
        fallback={<div data-testid="PageTestWrapperErrorBoundary" />}
      >
        <Suspense fallback={<div data-testid="PageTestWrapperSuspense" />}>
          <BrowserRouter>{children}</BrowserRouter>
        </Suspense>
      </ErrorBoundary>
    </HelmetProvider>
  );
};
