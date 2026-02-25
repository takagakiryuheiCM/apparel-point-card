import type { Request, Response } from "express";
import type * as inversify from "inversify";
import { ApiController } from "@/controller/api";
import {
  LOGGER,
  ERROR_RESPONSE_BUILDER,
  CREATE_AUTHORIZATION_URL_USE_CASE,
} from "@/di-container/service-id";

import type { Logger } from "@/domain/support/logger";
import { Methods as AuthorizationUrlMethod } from "@/generated/api/authorization-url";
import type { ErrorResponseBuilder } from "@/presenter/interfaces";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import {
  CreateAuthorizationUrlUseCase,
  CreateAuthorizationUrlUseCaseOutput,
} from "@/use-case/create-authorization-url-use-case";
export type AuthorizationUrlResponse =
  AuthorizationUrlMethod["post"]["resBody"];

const createAuthorizationUrlResolvedResponse = buildOkResponseBuilder(
  ({
    authorizationUrl,
  }: CreateAuthorizationUrlUseCaseOutput): AuthorizationUrlResponse => ({
    authorizationUrl: authorizationUrl,
  }),
);

export const buildCreateAuthorizationUrlHandler =
  ({ container }: { container: inversify.Container }) =>
  async (_req: Request, res: Response) => {
    const controller = new ApiController({
      logger: container.get<Logger>(LOGGER),
      useCase: container.get<CreateAuthorizationUrlUseCase>(
        CREATE_AUTHORIZATION_URL_USE_CASE,
      ),
      successResponseBuilder: createAuthorizationUrlResolvedResponse,
      errorResponseBuilder: container.get<ErrorResponseBuilder>(
        ERROR_RESPONSE_BUILDER,
      ),
    });

    const lineUserId = res.locals["lineUserId"] as string;

    await controller.handle({ memberId: lineUserId }, res);
  };
