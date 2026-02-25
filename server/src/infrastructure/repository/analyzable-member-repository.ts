import { Readable } from "stream";
import { S3Client } from "@aws-sdk/client-s3";
import { AnalyzableMemberRepository } from "@/domain/model/member/analyzable-member-repository";
import type { Logger } from "@/domain/support/logger";
import { uploadStreamToS3 } from "@/infrastructure/infrastructure-util/object-storage-util";
import { dateToString } from "@/util/date-util";

/**
 * リポジトリの実装
 */
type AnalyzableMemberRepositoryProps = {
  s3Client: S3Client;
  bucketName: string;
  logger: Logger;
};

export class AnalyzableMemberRepositoryImpl
  implements AnalyzableMemberRepository
{
  readonly #s3Client: S3Client;
  readonly #bucketName: string;
  readonly #logger: Logger;

  constructor({
    s3Client,
    bucketName,
    logger,
  }: AnalyzableMemberRepositoryProps) {
    this.#s3Client = s3Client;
    this.#bucketName = bucketName;
    this.#logger = logger;
  }

  async save(memberStream: Readable): Promise<undefined> {
    try {
      await uploadStreamToS3(
        this.#s3Client,
        this.#bucketName,
        `analyzable-members-${dateToString(new Date(), "YYYY-MM-DDTHH:mm:ssZ")}.csv`,
        memberStream,
        this.#logger,
      );
    } catch (error) {
      this.#logger.error("会員情報のS3保存処理でエラー発生", { error });
      throw error;
    }
  }
}
