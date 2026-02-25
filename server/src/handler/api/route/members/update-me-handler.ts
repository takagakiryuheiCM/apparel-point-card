import type { Request, Response } from "express";
import type * as inversify from "inversify";
import { ApiController } from "@/controller/api";
import {
  LOGGER,
  ERROR_RESPONSE_BUILDER,
  UPDATE_OFFICIAL_MEMBER_USE_CASE,
} from "@/di-container/service-id";

import type { Logger } from "@/domain/support/logger";
import { UpdateOfficialMemberParams } from "@/generated/api/@types";
import { Methods as MembersMeMethods } from "@/generated/api/members/me";
import type { ErrorResponseBuilder } from "@/presenter/interfaces";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import { UpdateOfficialMemberUseCase } from "@/use-case/update-official-member-use-case";
export type MembersMeResponse = MembersMeMethods["get"]["resBody"];

export const buildUpdateMeHandler =
  ({ container }: { container: inversify.Container }) =>
  async (
    req: Request<unknown, unknown, UpdateOfficialMemberParams>,
    res: Response,
  ) => {
    const controller = new ApiController({
      logger: container.get<Logger>(LOGGER),
      useCase: container.get<UpdateOfficialMemberUseCase>(
        UPDATE_OFFICIAL_MEMBER_USE_CASE,
      ),
      successResponseBuilder: buildOkResponseBuilder(),
      errorResponseBuilder: container.get<ErrorResponseBuilder>(
        ERROR_RESPONSE_BUILDER,
      ),
    });

    const lineUserId = res.locals["lineUserId"] as string;

    await controller.handle(
      {
        memberId: lineUserId,
        ...req.body,
      },
      res,
    );
  };
