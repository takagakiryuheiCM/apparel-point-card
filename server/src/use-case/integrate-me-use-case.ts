import type { UseCase } from "./interfaces";
import { AuthorizationStateRepository } from "@/domain/model/authorization-state/authorization-state-repository";
import { MemberStatuses } from "@/domain/model/member/member";
import { MemberRepository } from "@/domain/model/member/member-repository";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import { OAuth2Client } from "@/domain/support/api-client/oauth2-client";
import type { Logger } from "@/domain/support/logger";
import { InvalidError } from "@/util/error-util";

export class MeNotFoundError extends InvalidError {
  override name = "MeNotFoundError";
  override message = "会員が存在しません";
}
export class InvalidAuthorizationStateError extends InvalidError {
  override name = "InvalidAuthorizationStateError";
  override message = "認可状態が不正です";
}

export class AlreadyOfficialMemberError extends InvalidError {
  override name = "AlreadyOfficialMemberError";
  override message = "すでに本会員であるため、会員統合処理ができません";
}

export type IntegrateMeUseCaseInput = {
  memberId: string;
  state: string;
  code: string;
};

export type IntegrateMeUseCaseOutput = void;

export type IntegrateMeUseCaseProps = {
  readonly authorizationStateRepository: AuthorizationStateRepository;
  readonly memberRepository: MemberRepository;
  readonly oauth2Client: OAuth2Client;
  readonly memberSystemClient: MemberSystemClient;
  readonly logger: Logger;
};

export type IntegrateMeUseCase = UseCase<
  IntegrateMeUseCaseInput,
  IntegrateMeUseCaseOutput
>;

export class IntegrateMeUseCaseImpl implements IntegrateMeUseCase {
  readonly #authorizationStateRepository: AuthorizationStateRepository;
  readonly #memberRepository: MemberRepository;
  readonly #oauth2Client: OAuth2Client;
  readonly #memberSystemClient: MemberSystemClient;
  readonly #logger: Logger;

  constructor({
    authorizationStateRepository,
    memberRepository,
    oauth2Client,
    memberSystemClient,
    logger,
  }: IntegrateMeUseCaseProps) {
    this.#authorizationStateRepository = authorizationStateRepository;
    this.#memberRepository = memberRepository;
    this.#oauth2Client = oauth2Client;
    this.#memberSystemClient = memberSystemClient;
    this.#logger = logger;
  }

  async execute({
    memberId,
    state,
    code,
  }: IntegrateMeUseCaseInput): Promise<IntegrateMeUseCaseOutput> {
    this.#logger.debug("処理開始", {
      useCase: "integrate-me-use-case",
    });

    const me = await this.#memberRepository.findById(memberId);
    if (me == null) {
      throw new MeNotFoundError("Memberが存在しません");
    }
    if (me.status === MemberStatuses.OFFICIAL) {
      throw new AlreadyOfficialMemberError();
    }

    const authorizationState =
      await this.#authorizationStateRepository.findByMemberId(memberId);
    if (authorizationState == null) {
      throw new InvalidAuthorizationStateError("認可状態が存在しません");
    }
    const disabledAuthorizationState =
      authorizationState.checkIsValidAndDisable({
        currentDate: new Date(),
        state,
      });

    const { accessToken } = await this.#oauth2Client.fetchAccessToken({ code });
    this.#logger.debug("アクセストークン取得", {
      accessToken: "*".repeat(accessToken.length - 4) + accessToken.slice(-4),
    });

    const { newCustomerCode, newMembersNumber } =
      await this.#memberSystemClient.integrateMember({
        accessToken,
        membersNumber: me.membersNumber,
      });
    this.#logger.info("統合リクエスト完了", {
      newCustomerCode,
      newMembersNumber,
    });

    const integratedMember = me.integrate({
      customerCode: newCustomerCode,
      membersNumber: newMembersNumber,
    });

    await this.#memberRepository.save(integratedMember);

    await this.#authorizationStateRepository
      .save(disabledAuthorizationState)
      .catch((error) => {
        // NOTE: すでにCRMの統合処理および会員情報の保存が完了しているため、ロールバックせずに処理を続行させます（認可状態は短命なので仮に失敗したままでも影響は少ないと判断しました）
        this.#logger.error(
          "認可状態を期限切れに更新する処理に失敗しました。ロールバックが難しいため処理を続行します",
          {
            member: me,
            disabledAuthorizationState,
            error: error as Error,
          },
        );
      });
  }
}
