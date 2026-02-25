import { buildErrorResponseBuilder } from "./error-response-builder";
import { Logger } from "@/domain/support/logger";
import { AlreadyExistMemberError } from "@/use-case/register-temporary-member-use-case";
import {
  AuthenticationError,
  ConflictError,
  ForbiddenError,
  InternalServerError,
  InvalidError,
  NotFoundError,
} from "@/util/error-util";

const mockLogger = {
  info: vi.fn(),
  error: vi.fn(),
} as unknown as Logger;

describe("buildErrorResponseBuilder", () => {
  const builder = buildErrorResponseBuilder();

  test.each`
    ErrorType                  | expectedStatus
    ${InvalidError}            | ${400}
    ${AuthenticationError}     | ${401}
    ${ForbiddenError}          | ${403}
    ${NotFoundError}           | ${404}
    ${AlreadyExistMemberError} | ${409}
    ${ConflictError}           | ${409}
    ${InternalServerError}     | ${500}
    ${Error}                   | ${500}
  `(
    "should return correct httpStatus for $ErrorType",
    ({ ErrorType, expectedStatus }) => {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-call
      const error = new ErrorType("test error") as unknown as Error;
      const response = builder(error, mockLogger);
      expect(response.httpStatus).toBe(expectedStatus);
    },
  );
});
