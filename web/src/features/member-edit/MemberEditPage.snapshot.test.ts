import urlJoin from "url-join";
import { appUrl } from "@/testing-utils/constants";
import {
  handlersGetMembersMe,
  handlersPatchMembersMe,
} from "@/testing-utils/handlers";
import { test, expect } from "@/testing-utils/playwrightCustomMock";

test("[SS] 会員登録編集画面に初期値が表示されていること", async ({
  page,
  worker,
}) => {
  page.on("console", (msg) => console.log(msg.text()));
  // 準備
  await worker.use(
    handlersPatchMembersMe.success,
    handlersGetMembersMe.success.official,
  );

  // 実行
  await page.goto(urlJoin(appUrl, "/member/edit"));

  // 検証: 初期値が入力されていること
  await expect(page.getByLabel("メールアドレス")).not.toBeEmpty();
  await expect(page.getByLabel(/^姓[^(]/)).not.toBeEmpty(); // カナと区別できるように正規表現で指定

  // 検証: スナップショット撮影
  await expect(page).toHaveScreenshot();
});

test("会員登録編集が正常に完了すると、完了画面に遷移すること", async ({
  page,
  worker,
}) => {
  page.on("console", (msg) => console.log(msg.text()));

  // 準備
  await worker.use(
    handlersPatchMembersMe.success,
    handlersGetMembersMe.success.official,
  );

  // 実行
  await page.goto(urlJoin(appUrl, "/member/edit"));
  await page.getByRole("button", { name: "編集内容を確認する" }).click();
  await page.getByRole("button", { name: "登録する" }).click();

  // 検証
  await expect(page.getByText("会員登録の編集が完了しました")).toBeVisible();
});

test("本会員ではない場合、エラーが表示される", async ({ page, worker }) => {
  // 準備
  await worker.use(handlersGetMembersMe.success.temporary);
  // 実行
  await page.goto(urlJoin(appUrl, "/member/edit"));

  // 検証
  await expect(
    page.getByText("本会員でないため、会員情報の編集ができません"),
  ).toBeVisible();
});
