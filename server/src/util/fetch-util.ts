import { captureFetchGlobal } from "aws-xray-sdk-fetch";

/**
 * fetchをX-Rayでトレースできるようにしたラッパー
 */
export const fetch = async (
  url: string,
  init?: RequestInit,
): Promise<Response> => {
  return captureFetchGlobal()(url, init);
};
