import cors from "cors";
import express, {
  Express,
  NextFunction,
  Request,
  RequestHandler,
  Response,
} from "express";
import { middleware as openApiValidatorMiddleware } from "express-openapi-validator";
import type { Container } from "inversify";
import { buildLineAuthMiddleware } from "./middleware/handle-auth-middleware";
import { buildHandleOpenApiValidatorMiddleware } from "./middleware/handle-validator-middleware";
import { buildAuthorizationRouter } from "./route/authorization/authorization-router";
import { buildMembersRouter } from "./route/members/members-router";
import {
  LINE_APP_ALLOW_ORIGINS,
  LOGGER,
  OPEN_API_FILE_NAME,
} from "@/di-container/service-id";
import type { Logger } from "@/domain/support/logger";
import { UNEXPECTED_ERROR_MESSAGE } from "@/util/error-util";

export const buildApp = ({ container }: { container: Container }): Express => {
  const logger = container.get<Logger>(LOGGER);
  const allowOrigins = container.get<string>(LINE_APP_ALLOW_ORIGINS);
  const openApiFileName = container.get<string>(OPEN_API_FILE_NAME);

  const app = express();

  app.use(
    cors(
      allowOrigins !== ""
        ? { origin: allowOrigins.split(","), optionsSuccessStatus: 200 }
        : undefined, // もしallowOriginsが空文字列の場合、CORSはワイルドカードとなる
    ),
  );

  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.use((req, res, next) => {
    // ログ出力設定
    logger.appendKeys({
      path: req.path,
      method: req.method,
    });

    res.on("finish", () => {
      logger.info("レスポンス", {
        statusCode: res.statusCode,
      });

      // ログからlineUserIdを削除
      logger.removeKeys(["lineUserId"]);
    });

    next();
  });

  // バリデーション
  app.use(
    openApiValidatorMiddleware({
      apiSpec: `./${openApiFileName}`,
      validateRequests: {
        coerceTypes: false,
        removeAdditional: "all",
      },
    }),
  );
  app.use(buildHandleOpenApiValidatorMiddleware({ logger }));

  // 認証
  app.use(buildLineAuthMiddleware({ container }) as RequestHandler);

  app.use((req, _res, next) => {
    logger.info("リクエスト情報", {
      method: req.method,
      path: req.path,
      params: req.params,
      query: req.query,
      body: logger.maskPassword(req.body as object),
    });

    next();
  });

  // ルーティング
  app.use("/members", buildMembersRouter({ container }));
  app.use("/", buildAuthorizationRouter({ container }));

  // 包括的エラーハンドリング
  app.use((error: Error, req: Request, res: Response, _next: NextFunction) => {
    logger.error("個別に処理していないエラーをハンドリング", error);
    logger.info("エラー調査のためのリクエスト情報", {
      method: req.method,
      path: req.path,
      params: req.params,
      query: req.query,
      body: logger.maskPassword(req.body as object),
    });

    res.status(500).send({
      errorName: error.name,
      errorMessage: UNEXPECTED_ERROR_MESSAGE,
    });
  });

  return app;
};
