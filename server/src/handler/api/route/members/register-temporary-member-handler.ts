import type { Request, Response } from "express";
import type * as inversify from "inversify";
import { ApiController } from "@/controller/api";
import {
  LOGGER,
  ERROR_RESPONSE_BUILDER,
  REGISTER_TEMPORARY_MEMBER_USE_CASE,
} from "@/di-container/service-id";

import type { Logger } from "@/domain/support/logger";
import { Methods as MembersMethods } from "@/generated/api/members";
import type { ErrorResponseBuilder } from "@/presenter/interfaces";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import {
  RegisterTemporaryMemberUseCase,
  RegisterTemporaryMemberUseCaseOutput,
} from "@/use-case/register-temporary-member-use-case";

export type RegisterTemporaryMemberResponse = MembersMethods["post"]["resBody"];

const registerTemporaryMemberResolvedResponse = buildOkResponseBuilder(
  ({
    member,
  }: RegisterTemporaryMemberUseCaseOutput): RegisterTemporaryMemberResponse => ({
    id: member.id,
    status: member.status,
    membersNumber: member.membersNumber,
    point: 0, // 仮会員登録後は必ず0ポイント
  }),
);

export const buildRegisterTemporaryMemberHandler =
  ({ container }: { container: inversify.Container }) =>
  async (_req: Request, res: Response) => {
    const controller = new ApiController({
      logger: container.get<Logger>(LOGGER),
      useCase: container.get<RegisterTemporaryMemberUseCase>(
        REGISTER_TEMPORARY_MEMBER_USE_CASE,
      ),
      successResponseBuilder: registerTemporaryMemberResolvedResponse,
      errorResponseBuilder: container.get<ErrorResponseBuilder>(
        ERROR_RESPONSE_BUILDER,
      ),
    });

    const lineUserId = res.locals["lineUserId"] as string;

    await controller.handle({ id: lineUserId }, res);
  };
