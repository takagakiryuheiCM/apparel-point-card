import urlJoin from "url-join";
import { appUrl } from "@/testing-utils/constants";
import { handlersPostMembersMeDefinitiveRegistration } from "@/testing-utils/handlers";
import { test, expect } from "@/testing-utils/playwrightCustomMock";

test("[SS] 本会員登録が正常に完了する", async ({ page, worker }) => {
  page.on("console", (msg) => console.log(msg.text()));

  // 準備
  await worker.use(handlersPostMembersMeDefinitiveRegistration.success);

  // 実行
  await page.goto(urlJoin(appUrl, "/member/definitive-registration"));

  await page.getByLabel("メールアドレス").fill("test@example.com");
  await page.getByLabel("パスワード").fill("password01");
  await page.getByLabel(/^姓[^(]/).fill("山田"); // カナと区別できるように正規表現で指定
  await page.getByLabel(/^名[^(]/).fill("太郎"); // カナと区別できるように正規表現で指定
  await page.getByLabel("姓(カナ)").fill("ヤマダ");
  await page.getByLabel("名(カナ)").fill("タロウ");
  await page.getByLabel("郵便番号").fill("0123456");
  await page.getByLabel("都道府県").selectOption("北海道");
  await page.getByLabel("市区町村").fill("札幌市");
  await page.getByLabel("住所").fill("1-2-3");
  await page.getByLabel("電話番号").fill("09012345678");
  await page.getByRole("textbox", { name: "生年月日の年" }).fill("1999");
  await page.getByRole("textbox", { name: "生年月日の月" }).fill("12");
  await page.getByRole("textbox", { name: "生年月日の日" }).fill("12");
  await page.getByLabel("性別").selectOption("男性");

  await page.getByLabel("利用規約").click();

  await page.getByRole("button", { name: "登録内容を確認する" }).click();
  await page.getByRole("button", { name: "登録する" }).click();

  await expect(page.getByText("会員登録が完了しました")).toBeVisible();

  await expect(page).toHaveScreenshot();
});

test("アカウントセンターからパスワード以外の情報が取得でき、会員登録を完了できること", async ({
  page,
  worker,
}) => {
  page.on("console", (msg) => console.log(msg.text()));

  // デバッグ用にダイアログが表示されるため、自動で入力し閉じる
  page.on("dialog", (dialog) => dialog.accept("1"));

  // 準備
  await worker.use(handlersPostMembersMeDefinitiveRegistration.success);

  // 実行
  await page.goto(urlJoin(appUrl, "/member/definitive-registration"));
  await page.getByAltText("アカウントセンタークイック入力").click();
  // パスワードだけ手動で埋める
  await page.getByLabel("パスワード").fill("password01");

  await page.getByLabel("利用規約").click();

  await page.getByRole("button", { name: "登録内容を確認する" }).click();
  await page.getByRole("button", { name: "登録する" }).click();

  await expect(page.getByText("会員登録が完了しました")).toBeVisible();
});

test("[SS] 会員情報が存在しない場合エラーになる", async ({ page, worker }) => {
  // 準備
  await worker.use(
    handlersPostMembersMeDefinitiveRegistration.memberNotFoundError,
  );
  // 実行
  await page.goto(urlJoin(appUrl, "/member/definitive-registration"));

  await page.getByLabel("メールアドレス").fill("test@example.com");
  await page.getByLabel("パスワード").fill("password01");
  await page.getByLabel(/^姓[^(]/).fill("山田"); // カナと区別できるように正規表現で指定
  await page.getByLabel(/^名[^(]/).fill("太郎"); // カナと区別できるように正規表現で指定
  await page.getByLabel("姓(カナ)").fill("ヤマダ");
  await page.getByLabel("名(カナ)").fill("タロウ");
  await page.getByLabel("郵便番号").fill("0123456");
  await page.getByLabel("都道府県").selectOption("北海道");
  await page.getByLabel("市区町村").fill("札幌市");
  await page.getByLabel("住所").fill("1-2-3");
  await page.getByLabel("電話番号").fill("09012345678");
  await page.getByRole("textbox", { name: "生年月日の年" }).fill("1999");
  await page.getByRole("textbox", { name: "生年月日の月" }).fill("12");
  await page.getByRole("textbox", { name: "生年月日の日" }).fill("12");
  await page.getByLabel("性別").selectOption("男性");
  await page.getByLabel("利用規約").click();
  await page.getByRole("button", { name: "登録内容を確認する" }).click();
  await page.getByRole("button", { name: "登録する" }).click();

  await expect(page.getByText("会員情報が存在しません")).toBeVisible();

  await expect(page).toHaveScreenshot();
});
