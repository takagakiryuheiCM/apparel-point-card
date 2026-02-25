import type { NextFunction, Request, Response } from "express";
import { Container } from "inversify";
import {
  LINE_AUTH_CLIENT,
  LINE_CHANNEL_IDS,
  LOGGER,
} from "@/di-container/service-id";
import {
  type DecodedIdToken,
  FailedVerifyIdTokenError,
  InvalidAuthorizationHeaderError,
  type LineAuthClient,
  NoAuthorizationHeaderError,
} from "@/domain/support/api-client/line-auth-client";
import { Logger } from "@/domain/support/logger";
import { AuthenticationError } from "@/util/error-util";

/**
 * Authorizationヘッダの値からIDトークンを取得する
 */
export const retrieveIdToken = (authorization: string | undefined): string => {
  if (authorization == null) {
    throw new NoAuthorizationHeaderError();
  }

  // `Bearer ${IDトークン}` 形式の文字列からIDトークンを抽出する
  // cspell:disable-next-line
  const idToken = /[Bb]earer (.+)/.exec(authorization)?.[1];
  if (idToken == null) {
    throw new InvalidAuthorizationHeaderError();
  }
  return idToken;
};

/**
 * リクエストに含まれるIDトークンをLINEプラットフォームで検証する
 */
export const verifyRequest = async ({
  request,
  lineChannelIds,
  lineAuthClient,
  logger,
}: {
  request: Request;
  lineChannelIds: string[];
  lineAuthClient: LineAuthClient;
  logger: Logger;
}): Promise<DecodedIdToken> => {
  const idToken = retrieveIdToken(request.headers.authorization);

  // DEVとLOCAL環境など、1つのAPIで複数のLINEチャネルIDを許可する必要がある
  const errors: Error[] = [];

  // 各チャネルIDで順次検証を試みる
  for (const lineChannelId of lineChannelIds) {
    try {
      const decodedIdToken = await lineAuthClient.verifyIdToken({
        idToken,
        lineChannelId,
      });
      return decodedIdToken;
    } catch (error) {
      errors.push(error as Error);
    }
  }

  errors.forEach((error) => {
    logger.warn("LINEのIDトークン検証エラー", error);
  });

  // 全てのチャネルIDでの検証が失敗した場合
  throw new FailedVerifyIdTokenError(
    `全てのチャネルでトークン検証に失敗しました。試行したチャネル数: ${lineChannelIds.length}`,
  );
};

export const buildLineAuthMiddleware =
  ({ container }: { container: Container }) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const logger = container.get<Logger>(LOGGER);
    const lineAuthClient = container.get<LineAuthClient>(LINE_AUTH_CLIENT);
    const lineChannelIds = container.get<string>(LINE_CHANNEL_IDS).split(",");

    try {
      const decodedIdToken = await verifyRequest({
        request: req,
        lineChannelIds,
        lineAuthClient,
        logger,
      });
      const { sub: lineUserId } = decodedIdToken;

      // 全てのログにLineUserIdを埋め込む
      logger.appendKeys({ lineUserId });

      res.locals["lineUserId"] = lineUserId;
      return next();
    } catch (error) {
      if (error instanceof AuthenticationError) {
        logger.info("LINE認証エラー", error);
        return res.status(401).send({
          errorName: error.name,
          errorMessage: "不正なトークンです",
        });
      }
      return next(error);
    }
  };
