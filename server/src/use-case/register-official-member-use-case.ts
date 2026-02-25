import type { UseCase } from "./interfaces";
import { MemberStatuses } from "@/domain/model/member/member";
import { MemberRepository } from "@/domain/model/member/member-repository";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import type { Logger } from "@/domain/support/logger";
import { RegisterOfficialMemberParams } from "@/generated/api/@types";
import { InvalidError } from "@/util/error-util";

export class MeNotFoundError extends InvalidError {
  override name = "MeNotFoundError";
  override message = "会員が存在しません";
}

export class AlreadyOfficialMemberError extends InvalidError {
  override name = "AlreadyOfficialMemberError";
  override message = "すでに本会員であるため、本会員登録処理ができません";
}

export type RegisterOfficialMemberUseCaseInput =
  RegisterOfficialMemberParams & {
    memberId: string;
  };

export type RegisterOfficialMemberUseCaseOutput = void;

// NOTE: OAuth2.0で会員基盤が連携できる場合、会員登録機能はIdP側で持っているためミニアプリで本会員登録機能の実装は不要になる想定。その場合はこのユースケースは使用しない。
export type RegisterOfficialMemberUseCaseProps = {
  readonly memberRepository: MemberRepository;
  readonly memberSystemClient: MemberSystemClient;
  readonly logger: Logger;
};

export type RegisterOfficialMemberUseCase = UseCase<
  RegisterOfficialMemberUseCaseInput,
  RegisterOfficialMemberUseCaseOutput
>;

export class RegisterOfficialMemberUseCaseImpl
  implements RegisterOfficialMemberUseCase
{
  readonly #memberRepository: MemberRepository;
  readonly #memberSystemClient: MemberSystemClient;
  readonly #logger: Logger;

  constructor({
    memberRepository,
    memberSystemClient,
    logger,
  }: RegisterOfficialMemberUseCaseProps) {
    this.#memberRepository = memberRepository;
    this.#memberSystemClient = memberSystemClient;
    this.#logger = logger;
  }

  async execute({
    memberId,
    ...params
  }: RegisterOfficialMemberUseCaseInput): Promise<RegisterOfficialMemberUseCaseOutput> {
    this.#logger.debug("処理開始", {
      useCase: "register-official-member-use-case",
    });

    const me = await this.#memberRepository.findById(memberId);
    if (me == null) {
      throw new MeNotFoundError("Memberが存在しません");
    }
    if (me.status === MemberStatuses.OFFICIAL) {
      throw new AlreadyOfficialMemberError();
    }

    const { newCustomerCode } = await this.#memberSystemClient.registerMember({
      ...params,
      memberId: me.id,
      membersNumber: me.membersNumber,
    });
    this.#logger.info("本会員登録リクエスト完了", {
      newCustomerCode,
    });

    const officialMember = me.completeRegistration({
      customerCode: newCustomerCode,
    });

    // TODO: 会員システム側の登録成功後、ミニアプリ側のDB更新に失敗した場合の考慮を追加する
    await this.#memberRepository.save(officialMember);
  }
}
