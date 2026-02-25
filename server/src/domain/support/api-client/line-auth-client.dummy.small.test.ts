import {
  LineAuthClientDummyForLoadTesting,
  decodedIdTokenDummy,
} from "./line-auth-client.dummy";

test("Dummy prefixのIDToken（LINEユーザID）を送信しているため成功する", async () => {
  const lineAuthClient = new LineAuthClientDummyForLoadTesting();
  const result = await lineAuthClient.verifyIdToken({
    idToken: "DummyU123", // Dummy prefix
    lineChannelId: "1234567890",
  });
  expect(result).toEqual({ ...decodedIdTokenDummy, sub: "DummyU123" });
});

test("Dummy prefixでないIDToken（LINEユーザID）を送信しているため失敗する", async () => {
  const lineAuthClient = new LineAuthClientDummyForLoadTesting();
  await expect(() =>
    lineAuthClient.verifyIdToken({
      idToken: "U123", // Dummy prefixでない
      lineChannelId: "1234567890",
    }),
  ).rejects.toThrow(
    "テスト用のLINEユーザIDは `Dummy` から始まる必要があります",
  );
});
