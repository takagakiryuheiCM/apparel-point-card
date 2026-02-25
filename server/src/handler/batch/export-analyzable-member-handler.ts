import { ScheduledHandler } from "aws-lambda";
import { initHandler } from "../init-handler";
import {
  EXPORT_ANALYZABLE_MEMBER_USE_CASE,
  LOGGER,
} from "@/di-container/service-id";
import { Logger } from "@/domain/support/logger";
import { ExportAnalyzableMemberUseCase } from "@/use-case/export-analyzable-member-use-case";

const { container } = initHandler();

export const handler: ScheduledHandler = async () => {
  const logger = container.get<Logger>(LOGGER);
  const useCase = container.get<ExportAnalyzableMemberUseCase>(
    EXPORT_ANALYZABLE_MEMBER_USE_CASE,
  );

  try {
    await useCase.execute();
  } catch (e) {
    logger.error(
      "分析用会員情報出力バッチで予期せぬエラーをキャッチしました",
      e as Error,
    );
    throw e;
  }
};
