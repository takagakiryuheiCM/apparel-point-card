import { setupWorker } from "msw/browser";
import { baseHandlers } from "./handlers";

export const startMockServer = async () => {
  const worker = setupWorker(...baseHandlers);
  await worker.start();
};
