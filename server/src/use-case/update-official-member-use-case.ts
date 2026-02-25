import type { UseCase } from "./interfaces";
import { MemberStatuses } from "@/domain/model/member/member";
import { MemberRepository } from "@/domain/model/member/member-repository";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import type { Logger } from "@/domain/support/logger";
import { UpdateOfficialMemberParams } from "@/generated/api/@types";
import { InvalidError } from "@/util/error-util";

export class UpdateMeNotFoundError extends InvalidError {
  override name = "UpdateMeNotFoundError";
  override message = "更新可能なOfficialMemberが存在しません";
}

export class UpdateMeNotValidMemberError extends InvalidError {
  override name = "UpdateMeNotValidMemberError";
  override message = "不正な会員ステータスです";
}

export type UpdateOfficialMemberUseCaseInput = UpdateOfficialMemberParams & {
  memberId: string;
};

export type UpdateOfficialMemberUseCaseOutput = void;

export type UpdateOfficialMemberUseCaseProps = {
  readonly memberRepository: MemberRepository;
  readonly memberSystemClient: MemberSystemClient;
  readonly logger: Logger;
};

export type UpdateOfficialMemberUseCase = UseCase<
  UpdateOfficialMemberUseCaseInput,
  UpdateOfficialMemberUseCaseOutput
>;

export class UpdateOfficialMemberUseCaseImpl
  implements UpdateOfficialMemberUseCase
{
  readonly #memberRepository: MemberRepository;
  readonly #memberSystemClient: MemberSystemClient;
  readonly #logger: Logger;

  constructor({
    memberRepository,
    memberSystemClient,
    logger,
  }: UpdateOfficialMemberUseCaseProps) {
    this.#memberRepository = memberRepository;
    this.#memberSystemClient = memberSystemClient;
    this.#logger = logger;
  }

  async execute({
    memberId,
    ...params
  }: UpdateOfficialMemberUseCaseInput): Promise<UpdateOfficialMemberUseCaseOutput> {
    this.#logger.debug("処理開始", {
      useCase: "update-official-member-use-case",
    });

    const me = await this.#memberRepository.findById(memberId);
    if (me == null) {
      throw new UpdateMeNotFoundError("更新可能なOfficialMemberが存在しません");
    }
    if (me.status !== MemberStatuses.OFFICIAL) {
      throw new UpdateMeNotValidMemberError("不正な会員ステータスです");
    }

    // 会員システムへの更新リクエスト
    const resp = await this.#memberSystemClient.updateMember({
      ...params,
      memberId: me.id,
      membersNumber: me.membersNumber,
    });
    this.#logger.info("本会員更新リクエスト完了", {
      resp,
    });

    return;
  }
}
