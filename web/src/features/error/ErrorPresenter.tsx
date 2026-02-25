import React, { type FC, useEffect } from "react";
import type { FallbackProps } from "react-error-boundary";
import { Helmet } from "react-helmet-async";
import { Button } from "@/components/Button";
import { Layout } from "@/components/Layout";
import { useGtm } from "@/hooks/useGtm";
import { useLogger } from "@/hooks/useLogger";
import {
  ViewableError,
  errorToJson,
  errorAction,
  type ErrorAction,
} from "@/utils/errors";
import { buildAppTitle } from "@/utils/string";

export const ErrorPresenterView = ({
  errorTitle,
  errorDescription,
  children,
}: {
  errorTitle: string;
  errorDescription: string;
  children: React.ReactNode;
}) => (
  <>
    <Helmet>
      <title>{buildAppTitle("エラー")}</title>
    </Helmet>
    <Layout>
      <main
        data-testid="errorPresenter"
        className="flex flex-col gap-4 px-4 pt-8"
      >
        <span className="text-14ptW6">{errorTitle}</span>
        <span className="text-14ptW3">{errorDescription}</span>
        {children}
      </main>
    </Layout>
  </>
);

export const ErrorPresenter: FC<FallbackProps> = ({ error }) => {
  const { logger } = useLogger();
  const { sendErrorEvent } = useGtm();

  useEffect(() => {
    logger.error({ error: errorToJson(error as Error) });
    const errorType =
      error instanceof Error
        ? error.name !== ""
          ? error.name
          : "UnknownError"
        : "UnknownError";
    sendErrorEvent(errorType);
  }, [error, logger, sendErrorEvent]);

  if (error instanceof ViewableError) {
    return (
      <ErrorPresenterView
        errorTitle={error.messageTitle}
        errorDescription={
          error.messageDescription ??
          "ご迷惑をおかけしております。しばらくお待ちいただくか、再度お試しください。"
        }
      >
        <RetryButtonList
          errorActions={error.errorActions ?? [errorAction.closeApp]}
        />
      </ErrorPresenterView>
    );
  }

  return (
    <ErrorPresenterView
      errorTitle="エラーが発生しました"
      errorDescription="ご迷惑をおかけしております。しばらくお待ちいただくか、再度お試しください。"
    >
      <RetryButtonList errorActions={[errorAction.closeApp]} />
    </ErrorPresenterView>
  );
};

export const RetryButtonList: FC<{
  errorActions: ErrorAction[];
}> = ({ errorActions }) => {
  return (
    <>
      {errorActions.map(({ buttonText, onAction }) => {
        return (
          <Button
            key={buttonText}
            variant="contained"
            property="primary"
            onClick={onAction}
          >
            {buttonText}
          </Button>
        );
      })}
    </>
  );
};
