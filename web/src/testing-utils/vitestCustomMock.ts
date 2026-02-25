import type { SetupServer } from "msw/lib/node";
import { setupServer } from "msw/node";
import { test as base, expect } from "vitest";

export const mockServer = setupServer();

const test = base.extend<{
  server: SetupServer;
}>({
  server: mockServer,
});

export { test, expect };
