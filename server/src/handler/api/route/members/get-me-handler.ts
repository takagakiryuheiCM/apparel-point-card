import type { Request, Response } from "express";
import type * as inversify from "inversify";
import { ApiController } from "@/controller/api";
import {
  LOGGER,
  ERROR_RESPONSE_BUILDER,
  GET_ME_USE_CASE,
} from "@/di-container/service-id";
import { MemberStatuses } from "@/domain/model/member/member";
import type { Logger } from "@/domain/support/logger";
import { Methods as MembersMeMethods } from "@/generated/api/members/me";
import type { ErrorResponseBuilder } from "@/presenter/interfaces";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import { GetMeUseCase, GetMeUseCaseOutput } from "@/use-case/get-me-use-case";
export type MembersMeResponse = MembersMeMethods["get"]["resBody"];

const getMeResolvedResponse = buildOkResponseBuilder(
  ({ member }: GetMeUseCaseOutput): MembersMeResponse => {
    if (member.status === MemberStatuses.TEMPORARY) {
      return {
        id: member.id,
        status: member.status,
        membersNumber: member.membersNumber,
        // FIXME: 将来的にはポイントを外部システムから取得して返却する
        point: 123,
      };
    }

    if (member.status === MemberStatuses.OFFICIAL) {
      return {
        id: member.id,
        status: member.status,
        membersNumber: member.membersNumber,
        // FIXME: 将来的にはポイントを外部システムから取得して返却する
        point: 123,
        // FIXME: 本会員登録の実装時に見直す
        email: member.email,
        familyName: member.familyName,
        familyNameKana: member.familyNameKana,
        givenName: member.givenName,
        givenNameKana: member.givenNameKana,
        postalCode: member.postalCode,
        pref: member.pref,
        city: member.city,
        address: member.address,
        phoneNumber: member.phoneNumber,
        birthDate: member.birthDate,
        gender: member.gender,
      };
    }
    // 本来発生し得ないがTSでそこまで推論できないため追加
    throw new Error("Member type is invalid");
  },
);

export const buildGetMeHandler =
  ({ container }: { container: inversify.Container }) =>
  async (_req: Request, res: Response) => {
    const controller = new ApiController({
      logger: container.get<Logger>(LOGGER),
      useCase: container.get<GetMeUseCase>(GET_ME_USE_CASE),
      successResponseBuilder: getMeResolvedResponse,
      errorResponseBuilder: container.get<ErrorResponseBuilder>(
        ERROR_RESPONSE_BUILDER,
      ),
    });

    const lineUserId = res.locals["lineUserId"] as string;

    await controller.handle({ id: lineUserId }, res);
  };
