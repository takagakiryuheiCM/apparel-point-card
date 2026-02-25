import type { SuccessResponseBuilder } from "./interfaces";

export type ResolvedResponse<T> = (useCaseResult: T) => Record<string, unknown>;

export const buildOkResponseBuilder =
  <T>(
    resolvedResponse: ResolvedResponse<T> = () => ({}),
  ): SuccessResponseBuilder<T> =>
  (useCaseResult: T) => {
    return { httpStatus: 200, body: { ...resolvedResponse(useCaseResult) } };
  };
