import type { UseCase } from "./interfaces";
import {
  Gender,
  MemberStatuses,
  OfficialMember,
  TemporaryMember,
} from "@/domain/model/member/member";
import type { MemberRepository } from "@/domain/model/member/member-repository";
import { MemberSystemClient } from "@/domain/support/api-client/member-system-client";
import type { Logger } from "@/domain/support/logger";
import { DataIntegrityError, NotFoundError } from "@/util/error-util";

export class MeNotFoundError extends NotFoundError {}
export class MemberTypeError extends DataIntegrityError {}

export type GetMeUseCaseInput = {
  id: string;
};

type TemporaryMemberUseCaseOutPut = Pick<
  TemporaryMember,
  "id" | "membersNumber" | "status"
>;
type OfficialMemberUseCaseOutput = Pick<
  OfficialMember,
  | "id"
  | "status"
  | "membersNumber"
  | "issuedAt"
  | "registeredAt"
  | "customerCode"
> & {
  birthDate: string;
  email: string;
  gender: Gender;
  name: string;
  phoneNumber: string;
  familyName: string;
  givenName: string;
  familyNameKana: string;
  givenNameKana: string;
  postalCode: string;
  pref: string;
  city: string;
  address: string;
};

export type GetMeUseCaseOutput = {
  member: TemporaryMemberUseCaseOutPut | OfficialMemberUseCaseOutput;
};

export type GetMeUseCaseProps = {
  readonly memberRepository: MemberRepository;
  readonly logger: Logger;
  readonly memberSystemClient: MemberSystemClient;
};

export type GetMeUseCase = UseCase<GetMeUseCaseInput, GetMeUseCaseOutput>;

export class GetMeUseCaseImpl implements GetMeUseCase {
  readonly #memberRepository: MemberRepository;
  readonly #memberSystemClient: MemberSystemClient;
  readonly #logger: Logger;

  constructor({
    memberRepository,
    memberSystemClient,
    logger,
  }: GetMeUseCaseProps) {
    this.#memberRepository = memberRepository;
    this.#memberSystemClient = memberSystemClient;
    this.#logger = logger;
  }

  async execute({ id }: GetMeUseCaseInput): Promise<GetMeUseCaseOutput> {
    this.#logger.debug("処理開始", { useCase: "get-me-use-case" });

    const findByIdResult = await this.#memberRepository.findById(id);

    if (findByIdResult === null) {
      throw new MeNotFoundError();
    }

    if (findByIdResult.status === MemberStatuses.TEMPORARY) {
      return {
        member: findByIdResult,
      };
    }

    const fetchOfficialMemberRes =
      await this.#memberSystemClient.fetchOfficialMemberData({
        customerCode: findByIdResult.customerCode,
      });

    const {
      birthDate,
      email,
      gender,
      name,
      phoneNumber,
      familyName,
      familyNameKana,
      givenName,
      givenNameKana,
      postalCode,
      pref,
      city,
      address,
    } = fetchOfficialMemberRes;

    return {
      member: {
        ...findByIdResult,
        birthDate,
        email,
        gender,
        name,
        phoneNumber,
        familyName,
        familyNameKana,
        givenName,
        givenNameKana,
        postalCode,
        pref,
        city,
        address,
      },
    };
  }
}
