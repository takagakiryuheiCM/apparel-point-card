import type { UseCase } from "./interfaces";
import { TemporaryMember } from "@/domain/model/member/member";
import type { MemberRepository } from "@/domain/model/member/member-repository";
import { MembersNumberRepository } from "@/domain/model/members-number/members-number-repository";
import type { Logger } from "@/domain/support/logger";
import { ConflictError } from "@/util/error-util";

export class AlreadyExistMemberError extends ConflictError {
  override name = "AlreadyExistMemberError" as const;

  override message = "既に会員情報が存在します" as const;
}

export type RegisterTemporaryMemberUseCaseInput = {
  id: string;
};

export type RegisterTemporaryMemberUseCaseOutput = {
  member: TemporaryMember;
};

export type RegisterTemporaryMemberUseCaseProps = {
  readonly memberRepository: MemberRepository;
  readonly membersNumberRepository: MembersNumberRepository;
  readonly logger: Logger;
};

export type RegisterTemporaryMemberUseCase = UseCase<
  RegisterTemporaryMemberUseCaseInput,
  RegisterTemporaryMemberUseCaseOutput
>;

export class RegisterTemporaryMemberUseCaseImpl
  implements RegisterTemporaryMemberUseCase
{
  readonly #memberRepository: MemberRepository;

  readonly #membersNumberRepository: MembersNumberRepository;

  readonly #logger: Logger;

  constructor({
    memberRepository,
    membersNumberRepository,
    logger,
  }: RegisterTemporaryMemberUseCaseProps) {
    this.#memberRepository = memberRepository;
    this.#membersNumberRepository = membersNumberRepository;
    this.#logger = logger;
  }

  async execute({
    id,
  }: RegisterTemporaryMemberUseCaseInput): Promise<RegisterTemporaryMemberUseCaseOutput> {
    this.#logger.debug("処理開始", {
      useCase: "register-temporary-member-use-case",
    });

    // 重複登録確認
    const findByIdResult = await this.#memberRepository.findById(id);
    this.#logger.debug("findByIdResult", { findByIdResult });

    if (findByIdResult != null) {
      throw new AlreadyExistMemberError();
    }

    // メンバーズナンバーの発行
    const issueMembersNumberResult =
      await this.#membersNumberRepository.issue();
    this.#logger.debug("issueMembersNumberResult", {
      issueMembersNumberResult,
    });

    // 仮会員登録
    const temporaryMember = new TemporaryMember({
      id,
      membersNumber: issueMembersNumberResult.membersNumber,
      issuedAt: new Date(),
    });
    await this.#memberRepository.save(temporaryMember);

    return {
      member: temporaryMember,
    };
  }
}
