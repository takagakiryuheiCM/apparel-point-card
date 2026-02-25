import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { TopPage } from ".";
import { PageTestWrapper } from "@/testing-utils/PageTestWrapper";
import { baseHandlers } from "@/testing-utils/handlers";
import { test, expect } from "@/testing-utils/vitestCustomMock";

// TopPageのバーコードコンポーネントでエラーがでるのでモック化
vi.mock("react-barcode", () => ({
  default: () => <div data-testid="MockReactBarcode" />,
}));

describe("TopPage", () => {
  test("仮会員のページをレンダリング", async ({ server }) => {
    server.use(...baseHandlers);

    render(<TopPage />, { wrapper: PageTestWrapper });

    expect(await screen.findByTestId("TopPage")).toBeInTheDocument();
    expect(await screen.findByTestId("MockReactBarcode")).toBeInTheDocument();
    expect(await screen.findByText("仮会員")).toBeInTheDocument();
  });
});
