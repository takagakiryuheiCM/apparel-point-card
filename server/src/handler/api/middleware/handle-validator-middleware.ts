import type { NextFunction, Request, Response } from "express";
import {
  HttpError,
  InternalServerError as InternalServerErrorWithValidator,
} from "express-openapi-validator/dist/framework/types";
import type { Logger } from "@/domain/support/logger";
import { InternalServerError } from "@/util/error-util";

export class ValidatorInternalServerError extends InternalServerError {
  override name = "ValidatorInternalServerError" as const;
}

/**
 * Middleware to handle the result of OpenApiValidator.
 */
export const buildHandleOpenApiValidatorMiddleware =
  ({ logger }: { logger: Logger }) =>
  (error: HttpError, req: Request, res: Response, _next: NextFunction) => {
    logger.debug("OpenApiValidatorでエラー発生", {
      params: req.params,
      query: req.query,
      body: logger.maskPassword(req.body as object),
      message: error.message,
    });

    if (error instanceof InternalServerErrorWithValidator) {
      logger.error("OpenApiValidatorで内部エラーが発生", {
        params: req.params,
        query: req.query,
        body: logger.maskPassword(req.body as object),
        message: error.message,
        name: error.name,
        status: error.status,
        path: error.path,
      });
      const validatorInternalServerError = new ValidatorInternalServerError();
      return res.status(500).send({
        name: validatorInternalServerError.name,
        message: validatorInternalServerError.message,
      });
    }

    logger.info("バリデーションエラーが発生", {
      params: req.params,
      query: req.query,
      body: logger.maskPassword(req.body as object),
      message: error.message,
      name: error.name,
      errorPath: error.path,
      errorStatus: error.status,
    });
    // TODO セキュリティ対策として403エラーは404エラーとして返却したいケースも想定されるので
    // 要件に応じてステータスの変更が必要になるかもしれません
    return res.status(error.status).send({
      name: error.name,
      message: error.message,
    });
  };
