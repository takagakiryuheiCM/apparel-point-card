import crypto from "crypto";

/**
 * 英数字から構成されるランダムな文字列を作成する
 */
export const generateRandomString = (size: number): string => {
  // LINK: https://qiita.com/fukasawah/items/db7f0405564bdc37820e#%E3%82%88%E3%82%8A%E3%82%BB%E3%82%AD%E3%83%A5%E3%82%A2%E3%81%AA%E4%B9%B1%E6%95%B0%E7%94%9F%E6%88%90%E5%99%A8%E3%81%A7-1
  const S = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  return Array.from(crypto.randomFillSync(new Uint8Array(size)))
    .map((n) => S[n % S.length])
    .join("");
};
