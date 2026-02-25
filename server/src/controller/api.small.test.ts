import type { Response } from "express";
import { Mock } from "vitest";
import { ApiController } from "@/controller/api";
import { Logger } from "@/domain/support/logger";
import { LoggerImpl } from "@/infrastructure/logger";

describe("ApiControllerのテスト", () => {
  let logger: Logger;
  let res: Response;
  let successResponseBuilder: Mock;
  let errorResponseBuilder: Mock;
  let useCase: { execute: Mock };
  let apiController: ApiController<unknown, unknown>;

  beforeEach(() => {
    logger = new LoggerImpl({
      logLevel: "DEBUG",
      serviceName: "dummy",
    });
    logger.info = vi.fn();
    logger.debug = vi.fn();
    logger.warn = vi.fn();
    logger.error = vi.fn();

    res = {
      status: vi.fn().mockReturnThis(),
      send: vi.fn(),
    } as unknown as Response;

    successResponseBuilder = vi.fn();
    errorResponseBuilder = vi.fn();

    useCase = {
      execute: vi.fn(),
    };
    apiController = new ApiController({
      logger,
      useCase,
      successResponseBuilder,
      errorResponseBuilder,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("[正常系]ユースケースでデータの取得に成功", async () => {
    const input = { lineUserId: "dummy" };

    const dummyData = {
      lineUserId: "dummy",
      id: "1",
      name: "John Doe",
      issuedAt: "2023-07-26T00:00:00.000Z",
    };

    useCase.execute.mockResolvedValue(dummyData);

    const dummySuccessResponseBuilderResult = {
      httpStatus: 200,
      body: {
        id: dummyData.id,
        name: dummyData.name,
        issuedAt: dummyData.issuedAt,
      },
    };
    successResponseBuilder.mockReturnValue(dummySuccessResponseBuilderResult);

    await apiController.handle(input, res);

    expect(useCase.execute).toHaveBeenCalledWith(input);
    expect(successResponseBuilder).toHaveBeenCalledWith(dummyData);
    expect(res.status).toHaveBeenCalledWith(
      dummySuccessResponseBuilderResult.httpStatus,
    );
    expect(res.send).toHaveBeenCalledWith(
      dummySuccessResponseBuilderResult.body,
    );
    expect(logger.error).not.toHaveBeenCalled();
    expect(errorResponseBuilder).not.toHaveBeenCalled();
  });

  test("[異常系]ユースケースでデータの取得に失敗", async () => {
    const input = { lineUserId: "dummy" };

    const dummyError = new Error("テストエラーが発生しました");
    useCase.execute.mockRejectedValue(dummyError);

    const dummyErrorResponseBuilderResult = {
      httpStatus: 500,
      body: {
        error: "Error",
        message: "テストエラーが発生しました",
      },
    };

    errorResponseBuilder.mockReturnValue(dummyErrorResponseBuilderResult);

    await apiController.handle(input, res);

    expect(res.status).toHaveBeenCalledWith(
      dummyErrorResponseBuilderResult.httpStatus,
    );
    expect(res.send).toHaveBeenCalledWith(dummyErrorResponseBuilderResult.body);
    expect(errorResponseBuilder).toHaveBeenCalledWith(dummyError, logger);
    expect(logger.error).not.toHaveBeenCalled();
    expect(successResponseBuilder).not.toHaveBeenCalled();
  });
});
