import * as matchers from "@testing-library/jest-dom/matchers";
import { cleanup } from "@testing-library/react";
import { expect, afterEach } from "vitest";
import "@testing-library/jest-dom/vitest";
import { mockServer } from "@/testing-utils/vitestCustomMock";

expect.extend(matchers);

beforeAll(() => mockServer.listen({ onUnhandledRequest: "error" }));

afterAll(() => mockServer.close());

afterEach(() => {
  mockServer.resetHandlers();
  cleanup();
});
