import type { Response } from "express";
import type { Logger } from "@/domain/support/logger";
import type {
  ErrorResponseBuilder,
  SuccessResponseBuilder,
} from "@/presenter/interfaces";
import type { UseCase } from "@/use-case/interfaces";

export type ApiControllerProps<Input, Output> = {
  logger: Logger;
  useCase: UseCase<Input, Output>;
  successResponseBuilder: SuccessResponseBuilder<Output>;
  errorResponseBuilder: ErrorResponseBuilder;
};

export class ApiController<UseCaseInput, UseCaseOutput> {
  readonly #logger: Logger;

  readonly #useCase: UseCase<UseCaseInput, UseCaseOutput>;

  readonly #successResponseBuilder: SuccessResponseBuilder<UseCaseOutput>;

  readonly #errorResponseBuilder: ErrorResponseBuilder;

  constructor({
    logger,
    useCase,
    successResponseBuilder,
    errorResponseBuilder,
  }: ApiControllerProps<UseCaseInput, UseCaseOutput>) {
    this.#logger = logger;
    this.#useCase = useCase;
    this.#successResponseBuilder = successResponseBuilder;
    this.#errorResponseBuilder = errorResponseBuilder;
  }

  async handle(input: UseCaseInput, res: Response): Promise<void> {
    try {
      const useCaseResult = await this.#useCase.execute(input);
      const response = this.#successResponseBuilder(useCaseResult);
      res.status(response.httpStatus).send(response.body);
      return;
    } catch (error) {
      if (!(error instanceof Error)) {
        this.#logger.error("Error is not an instance of Error", { error });
        throw error;
      }
      const response = this.#errorResponseBuilder(error, this.#logger);
      res.status(response.httpStatus).send(response.body);
      return;
    }
  }
}
