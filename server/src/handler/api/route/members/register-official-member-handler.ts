import type { Request, Response } from "express";
import type * as inversify from "inversify";
import { ApiController } from "@/controller/api";
import {
  LOGGER,
  ERROR_RESPONSE_BUILDER,
  REGISTER_OFFICIAL_MEMBER_USE_CASE,
} from "@/di-container/service-id";

import type { Logger } from "@/domain/support/logger";
import { RegisterOfficialMemberParams } from "@/generated/api/@types";
import { Methods as MembersMeMethods } from "@/generated/api/members/me";
import type { ErrorResponseBuilder } from "@/presenter/interfaces";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import { RegisterOfficialMemberUseCase } from "@/use-case/register-official-member-use-case";
export type MembersMeResponse = MembersMeMethods["get"]["resBody"];

export const buildRegisterOfficialMemberHandler =
  ({ container }: { container: inversify.Container }) =>
  async (
    req: Request<unknown, unknown, RegisterOfficialMemberParams>,
    res: Response,
  ) => {
    const controller = new ApiController({
      logger: container.get<Logger>(LOGGER),
      useCase: container.get<RegisterOfficialMemberUseCase>(
        REGISTER_OFFICIAL_MEMBER_USE_CASE,
      ),
      successResponseBuilder: buildOkResponseBuilder(),
      errorResponseBuilder: container.get<ErrorResponseBuilder>(
        ERROR_RESPONSE_BUILDER,
      ),
    });

    const lineUserId = res.locals["lineUserId"] as string;
    const {
      mailAddress,
      password,
      familyName,
      familyNameKana,
      givenName,
      givenNameKana,
      birthDate,
      gender,
      postalCode,
      phoneNumber,
      pref,
      city,
      address,
    } = req.body;
    await controller.handle(
      {
        memberId: lineUserId,
        mailAddress,
        password,
        familyName,
        familyNameKana,
        givenName,
        givenNameKana,
        phoneNumber,
        birthDate,
        gender,
        postalCode,
        pref,
        city,
        address,
      },
      res,
    );
  };
