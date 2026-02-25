import type { UseCase } from "./interfaces";
import { AnalyzableMemberRepository } from "@/domain/model/member/analyzable-member-repository";
import type { MemberRepository } from "@/domain/model/member/member-repository";
import type { Logger } from "@/domain/support/logger";
import { createJsonToCsvTransformer } from "@/util/json-util";

export type ExportAnalyzableMemberUseCaseProps = {
  readonly memberRepository: MemberRepository;
  readonly analyzableMemberRepository: AnalyzableMemberRepository;
  readonly logger: Logger;
};

export type ExportAnalyzableMemberUseCase = UseCase<void, undefined>;

export class ExportAnalyzableMemberUseCaseImpl
  implements ExportAnalyzableMemberUseCase
{
  readonly #memberRepository: MemberRepository;
  readonly #analyzableMemberRepository: AnalyzableMemberRepository;
  readonly #logger: Logger;

  constructor({
    memberRepository,
    analyzableMemberRepository,
    logger,
  }: ExportAnalyzableMemberUseCaseProps) {
    this.#memberRepository = memberRepository;
    this.#analyzableMemberRepository = analyzableMemberRepository;
    this.#logger = logger;
  }

  async execute(): Promise<undefined> {
    this.#logger.info("会員情報出力バッチ: 処理開始", {
      useCase: "export-analyzable-member-use-case",
    });
    const membersReadableStream = this.#memberRepository.findAllStream();
    const transformer = createJsonToCsvTransformer({
      headers: [
        "id",
        "membersNumber",
        "status",
        "issuedAt",
        "registeredAt",
        "customerCode",
      ],
    });

    // ストリームの進行状況を監視
    let readItems = 0;
    membersReadableStream.on("data", () => {
      readItems++;
      if (readItems % 10_000 === 0) {
        this.#logger.debug(`Read ${readItems} items`);
      }
    });
    membersReadableStream.on("error", (error: unknown) => {
      this.#logger.error("DynamoDBからのStreamスキャンでエラー発生", { error });
    });
    let transformedItems = 0;
    transformer.on("data", () => {
      transformedItems++;
      if (transformedItems % 10_000 === 0) {
        this.#logger.debug(`Transformed ${transformedItems} items`);
      }
    });
    transformer.on("error", (error: unknown) => {
      this.#logger.error("JSONからCSV変換処理でエラー発生", { error });
    });

    await this.#analyzableMemberRepository.save(
      membersReadableStream.pipe(transformer),
    );

    this.#logger.info("会員情報出力バッチ: 正常終了", {
      useCase: "export-analyzable-member-use-case",
    });
  }
}
