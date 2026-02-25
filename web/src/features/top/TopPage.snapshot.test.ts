import { appUrl } from "@/testing-utils/constants";
import { baseHandlers, handlersGetMembersMe } from "@/testing-utils/handlers";
import { test, expect } from "@/testing-utils/playwrightCustomMock";

test("[SS]初回訪問ユーザー：仮会員のトップページが表示される", async ({
  page,
  worker,
}) => {
  await worker.use(...baseHandlers);

  await page.goto(appUrl);

  await expect(page.getByTestId("TopPage")).toBeVisible();
  await expect(page).toHaveScreenshot();
});

test("[SS]本会員は本会員専用のトップページが表示される", async ({
  page,
  worker,
}) => {
  await worker.use(...baseHandlers, handlersGetMembersMe.success.official);

  await page.goto(appUrl);

  await expect(page.getByTestId("TopPage")).toBeVisible();
  await expect(page).toHaveScreenshot();
});
