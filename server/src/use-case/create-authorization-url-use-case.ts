import type { UseCase } from "./interfaces";
import { AuthorizationState } from "@/domain/model/authorization-state/authorization-state";
import { AuthorizationStateRepository } from "@/domain/model/authorization-state/authorization-state-repository";
import { MemberStatuses } from "@/domain/model/member/member";
import { MemberRepository } from "@/domain/model/member/member-repository";
import { OAuth2Client } from "@/domain/support/api-client/oauth2-client";
import type { Logger } from "@/domain/support/logger";
import { InvalidError } from "@/util/error-util";

export class MemberNotFoundError extends InvalidError {
  override readonly name = "MemberNotFoundError";
  override readonly message = "会員が見つかりませんでした";
}

export class AlreadyOfficialMemberError extends InvalidError {
  override readonly name = "AlreadyOfficialMemberError";
  override readonly message =
    "Memberの状態がすでに本会員であるため、認可処理はできません";
}

export type CreateAuthorizationUrlUseCaseInput = {
  memberId: string;
};

export type CreateAuthorizationUrlUseCaseOutput = {
  authorizationUrl: string;
};

export type CreateAuthorizationUrlUseCaseProps = {
  readonly authorizationStateRepository: AuthorizationStateRepository;
  readonly memberRepository: MemberRepository;
  readonly oauth2Client: OAuth2Client;
  readonly logger: Logger;
};

export type CreateAuthorizationUrlUseCase = UseCase<
  CreateAuthorizationUrlUseCaseInput,
  CreateAuthorizationUrlUseCaseOutput
>;

export class CreateAuthorizationUrlUseCaseImpl
  implements CreateAuthorizationUrlUseCase
{
  readonly #authorizationStateRepository: AuthorizationStateRepository;
  readonly #memberRepository: MemberRepository;
  readonly #oauth2Client: OAuth2Client;
  readonly #logger: Logger;

  constructor({
    authorizationStateRepository,
    memberRepository,
    oauth2Client,
    logger,
  }: CreateAuthorizationUrlUseCaseProps) {
    this.#authorizationStateRepository = authorizationStateRepository;
    this.#memberRepository = memberRepository;
    this.#oauth2Client = oauth2Client;
    this.#logger = logger;
  }

  async execute({
    memberId,
  }: CreateAuthorizationUrlUseCaseInput): Promise<CreateAuthorizationUrlUseCaseOutput> {
    this.#logger.debug("処理開始", {
      useCase: "create-authorization-url-use-case",
    });

    const me = await this.#memberRepository.findById(memberId);
    if (me == null) {
      throw new MemberNotFoundError();
    }
    if (me.status === MemberStatuses.OFFICIAL) {
      throw new AlreadyOfficialMemberError();
    }

    const authorizationState = AuthorizationState.generate({
      memberId,
      currentDate: new Date(),
    });

    await this.#authorizationStateRepository.save(authorizationState);

    const authorizationUrl = this.#oauth2Client.getAuthorizationUrl({
      state: authorizationState.authorizationState,
    });

    return {
      authorizationUrl,
    };
  }
}
