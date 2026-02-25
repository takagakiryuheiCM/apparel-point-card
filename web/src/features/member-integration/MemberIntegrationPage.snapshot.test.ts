import urlJoin from "url-join";
import { appUrl } from "@/testing-utils/constants";
import { handlersPostMembersMeIntegrate } from "@/testing-utils/handlers";
import { test, expect } from "@/testing-utils/playwrightCustomMock";

test("[SS] 画面表示時のクエリパラメータを利用して会員統合APIが呼び出され、成功すると完了画面が表示されること", async ({
  page,
  worker,
}) => {
  // 準備
  await worker.use(handlersPostMembersMeIntegrate.success);
  const requestPromise = page.waitForRequest(
    (request) =>
      request.url().includes("/members/me/integrate") &&
      request.method() === "POST",
  );

  // 実行
  await page.goto(
    urlJoin(appUrl, "/member/integrate?code=sampleCode&state=sampleState"),
  );
  const request = await requestPromise;

  // 検証
  expect(request.postDataJSON()).toHaveProperty("code", "sampleCode");
  expect(request.postDataJSON()).toHaveProperty("state", "sampleState");
  await expect(page.getByText("会員統合が完了しました")).toBeVisible();
  await expect(page).toHaveScreenshot();
});
