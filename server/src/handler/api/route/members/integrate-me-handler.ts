import type { Request, Response } from "express";
import type * as inversify from "inversify";
import { ApiController } from "@/controller/api";
import {
  LOGGER,
  ERROR_RESPONSE_BUILDER,
  INTEGRATE_ME_USE_CASE,
} from "@/di-container/service-id";

import type { Logger } from "@/domain/support/logger";
import { IntegrateMeParams } from "@/generated/api/@types";
import { Methods as MembersMeMethods } from "@/generated/api/members/me";
import type { ErrorResponseBuilder } from "@/presenter/interfaces";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import { IntegrateMeUseCase } from "@/use-case/integrate-me-use-case";
export type MembersMeResponse = MembersMeMethods["get"]["resBody"];

export const buildIntegrateMeHandler =
  ({ container }: { container: inversify.Container }) =>
  async (req: Request<unknown, unknown, IntegrateMeParams>, res: Response) => {
    const controller = new ApiController({
      logger: container.get<Logger>(LOGGER),
      useCase: container.get<IntegrateMeUseCase>(INTEGRATE_ME_USE_CASE),
      successResponseBuilder: buildOkResponseBuilder(),
      errorResponseBuilder: container.get<ErrorResponseBuilder>(
        ERROR_RESPONSE_BUILDER,
      ),
    });

    const lineUserId = res.locals["lineUserId"] as string;
    const { code, state } = req.body;

    await controller.handle({ memberId: lineUserId, code, state }, res);
  };
