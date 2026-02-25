import type { NextFunction, Request, Response } from "express";
import {
  HttpError,
  InternalServerError,
} from "express-openapi-validator/dist/framework/types";
import {
  ValidatorInternalServerError,
  buildHandleOpenApiValidatorMiddleware,
} from "./handle-validator-middleware";
import type { Logger } from "@/domain/support/logger";

describe("Test for buildHandleOpenApiValidatorMiddleware", () => {
  const logger = {
    debug: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    maskPassword: vi.fn(),
  } as unknown as Logger;

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("OpenApiValidator側で内部エラーが発生した場合、500を返却する", () => {
    const middleware = buildHandleOpenApiValidatorMiddleware({ logger });

    // Input
    const error = new InternalServerError({
      message: "Internal Server Error",
      path: "/path",
    });

    // Mock
    const res = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    };

    const req = {
      params: {},
      query: {},
      body: {},
    };

    // Execution
    middleware(
      error,
      req as unknown as Request,
      res as unknown as Response,
      null as unknown as NextFunction,
    );

    // Validation
    expect(logger.debug).toHaveBeenCalledWith("OpenApiValidatorでエラー発生", {
      params: {},
      query: {},
      body: undefined,
      message: error.message,
    });
    expect(logger.error).toHaveBeenCalledWith(
      "OpenApiValidatorで内部エラーが発生",
      {
        params: {},
        query: {},
        body: undefined,
        message: error.message,
        name: error.name,
        status: error.status,
        path: error.path,
      },
    );
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.send).toHaveBeenCalledWith({
      name: new ValidatorInternalServerError().name,
      message: new ValidatorInternalServerError().message,
    });
  });

  test.each`
    status | message          | errorName
    ${400} | ${"Bad Request"} | ${"BadRequestError"}
    ${404} | ${"Not Found"}   | ${"NotFoundError"}
  `(
    "エラーが発生した場合、適切なステータスコードを返却する",
    ({ status, message, errorName }) => {
      const middleware = buildHandleOpenApiValidatorMiddleware({ logger });

      // Input
      const error = new HttpError({
        status,
        message,
        name: errorName,
        path: "/path",
      });

      // Mock
      const res = {
        status: vi.fn().mockReturnThis(),
        send: vi.fn(),
      };

      const req = {
        params: {},
        query: {},
        body: {},
      };

      // Execution
      middleware(
        error,
        req as unknown as Request,
        res as unknown as Response,
        null as unknown as NextFunction,
      );

      // Validation
      expect(logger.debug).toHaveBeenCalledWith(
        "OpenApiValidatorでエラー発生",
        {
          params: {},
          query: {},
          body: undefined,
          message: error.message,
        },
      );
      expect(logger.info).toHaveBeenCalledWith("バリデーションエラーが発生", {
        params: {},
        query: {},
        body: undefined,
        message: error.message,
        name: error.name,
        errorPath: error.path,
        errorStatus: error.status,
      });
      expect(res.status).toHaveBeenCalledWith(status);
      expect(res.send).toHaveBeenCalledWith({
        name: error.name,
        message: error.message,
      });
    },
  );
});
