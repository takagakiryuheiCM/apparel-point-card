import liff from "@line/liff";
import type {
  CommonProfile,
  CommonProfileError,
  SEX_ENUM,
  Scope as AccountCenterScope,
} from "@line/liff-common-profile-plugin";
import AccountCenterButtonImageUrl from "../../assets/line-account-center-black-with-description.png";
import { config } from "@/config";
import { useGtm } from "@/hooks/useGtm";
import { useLogger } from "@/hooks/useLogger";
import type { Logger } from "@/support/logger/logger";

/** プロフィール取得で使用するスコープ一覧 */
const PROFILE_SCOPES: AccountCenterScope[] = [
  "family-name",
  "given-name",
  "family-name-kana",
  "given-name-kana",
  "sex-enum",
  "bday-day",
  "bday-month",
  "bday-year",
  "tel",
  "email",
  "postal-code",
  "address-level1",
  "address-level2",
  "address-level3",
  "address-level4",
];

type AccountCenterSexEnum = (typeof SEX_ENUM)[keyof typeof SEX_ENUM];

/**
 * 呼び出し元に返却するプロフィールの型
 */
export type AccountCenterProfile = {
  "family-name": string | undefined;
  "given-name": string | undefined;
  "family-name-kana": string | undefined;
  "given-name-kana": string | undefined;
  gender: "MALE" | "FEMALE" | "NOT_SET" | undefined;
  "bday-day": number | undefined;
  "bday-month": number | undefined;
  "bday-year": number | undefined;
  /** ハイフン無しの電話番号 */
  tel: string | undefined;
  email: string | undefined;
  /** ハイフン無しの郵便番号 */
  "postal-code": string | undefined;
  "address-level1": string | undefined;
  "address-level2": string | undefined;
  "address-level3": string | undefined;
  "address-level4": string | undefined;
};

/**
 * アカウントセンターから取得できるプロフィールの型
 */
type CommonProfileData = Partial<CommonProfile> | null;

/** アカウントセンターから返却されるデータの型 */
type CommonProfileResponse = {
  data: CommonProfileData;
  error: Partial<CommonProfileError> | null;
};

/**
 * LINEアカウントセンターコンポーネント
 * 画像を押すと、LINEアカウントセンターからプロフィール情報を取得し、`onFetchProfile`を呼び出します
 */
export const LineAccountCenterButton = ({
  onFetchProfile,
}: {
  onFetchProfile: (profile: AccountCenterProfile) => void;
}) => {
  const { logger } = useLogger();
  const { sendAccountCenterEvent, sendAccountCenterInputEvent } = useGtm();

  const onClick = async () => {
    sendAccountCenterEvent();
    const profileData = await fetchProfile(logger);
    // ウインドウを閉じた場合、nullが返却される
    if (profileData === null) return;

    sendAccountCenterInputEvent();
    onFetchProfile({
      "family-name": profileData["family-name"],
      "given-name": profileData["given-name"],
      "family-name-kana": profileData["family-name-kana"],
      "given-name-kana": profileData["given-name-kana"],
      "bday-day": profileData["bday-day"],
      "bday-month": profileData["bday-month"],
      "bday-year": profileData["bday-year"],
      email: profileData.email,
      "postal-code": formatter.postalCode(profileData["postal-code"]),
      "address-level1": profileData["address-level1"],
      "address-level2": profileData["address-level2"],
      "address-level3": profileData["address-level3"],
      "address-level4": profileData["address-level4"],
      tel: formatter.tel(profileData.tel),
      gender: formatter.gender(profileData["sex-enum"], logger),
    });
    return;
  };

  return (
    <button type="button" className="w-fit" onClick={onClick}>
      <img
        width="228px"
        src={AccountCenterButtonImageUrl}
        alt="アカウントセンタークイック入力"
      />
    </button>
  );
};

/**
 * プロフィール情報を取得する
 */
const fetchProfile = async (logger: Logger): Promise<CommonProfileData> => {
  const profileResponse = await getProfileData();

  if (profileResponse.error != null) {
    // NOTE: 問題なくdataが取得できている場合でも、errorが渡ってくる場合があるのでlog出力のみ
    // 例："error": { "postal-code": ["Postal code contains non-numeric characters"] }
    logger.warn({
      message: "アカウントセンターからのデータ取得時にエラーが返却されました",
      error: profileResponse.error,
    });
  }

  return profileResponse.data;
};

/**
 * プロフィールデータを取得する（モック/本番の分岐処理）
 */
const getProfileData = async (): Promise<CommonProfileResponse> => {
  // モックデータを使用しない場合は本番APIからデータを取得（実際のデータを取得するには申請が必要、申請前はmockedLiffをtrueにする）
  if (!config.mockedLiff) {
    return await liff.$commonProfile.get(PROFILE_SCOPES);
  }

  // LIFFブラウザの場合はダミーデータを取得
  const isLiffBrowser = liff.isInClient();
  const dummyIndex = parseInt(window.prompt("ダミー番号(1~10)") ?? "1", 10);
  if (isLiffBrowser) {
    return await liff.$commonProfile.getDummy(
      PROFILE_SCOPES,
      undefined,
      dummyIndex,
    );
  }

  // LIFFブラウザでない場合はモックデータを返す。（クイック入力はLIFFブラウザのみで利用可能）
  return {
    data: mockData[dummyIndex - 1] as CommonProfileData,
    error: null,
  };
};

/** 値を変換する */
const formatter = {
  /** 郵便番号 */
  postalCode: (raw?: string) => {
    if (raw == null) return undefined;
    return /^\d{3}-?\d{4}$/.test(raw) ? raw.replaceAll("-", "") : undefined;
  },
  /** 電話番号 */
  tel: (raw?: string) => {
    if (raw == null) return undefined;
    return raw.replaceAll("-", "");
  },
  /** 性別 */
  gender: (sexEnum?: AccountCenterSexEnum, _logger?: Logger) => {
    if (sexEnum == null) return undefined;
    switch (sexEnum) {
      case 0:
        return "MALE";
      case 1:
        return "FEMALE";
      case 2:
      case 3:
        return "NOT_SET";
    }
  },
};

/**
 * モックデータ
 * 全て実際のAPIから取得できたデータを利用している
 * cspell:disable
 */
const mockData: CommonProfileData[] = [
  {
    // 1
    "family-name": "見本田",
    "given-name": "見本夫",
    "family-name-kana": "ダミータ",
    "given-name-kana": "ダミーオ",
    "sex-enum": 0,
    "bday-day": 12,
    "bday-month": 3,
    "bday-year": 1998,
    tel: "09012345678",
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "1020094",
    "address-level1": "東京都",
    "address-level2": "千代田区",
    "address-level3": "紀尾井町1-2",
    "address-level4": "東京ガーデンテラス紀尾井町",
  },
  {
    // 2
    "sex-enum": 1,
    "bday-day": 12,
    "bday-month": 3,
    "bday-year": 1998,
    tel: "09012345678",
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "N5X 1N7",
    "address-level1": "東京都",
    "address-level3": "紀尾井町1-2",
    "address-level4": "東京ガーデンテラス紀尾井町",
  },
  {
    // 3
    "family-name": "見本田",
    "family-name-kana": "ダミータ",
    "sex-enum": 2,
    tel: "09012345678",
    email:
      "dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dummy_39dumm@yahoo.co.jp",
    "postal-code": "102-0094",
    "address-level1": "東京都",
    "address-level2": "千代田区",
    "address-level4": "東京ガーデンテラス紀尾井町",
  },
  {
    // 4
    "given-name": "見本夫",
    "given-name-kana": "ダミーオ",
    "sex-enum": 3,
    "bday-day": 12,
    "bday-month": 3,
    "bday-year": 1998,
    tel: "0901234567",
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "1077 AA2 15000N5X 1N7107715000X 1077 AA2 15000N5X  1N71",
    "address-level1": "東京都",
    "address-level2": "千代田区",
    "address-level3": "紀尾井町1-2",
  },
  {
    // 5
    "family-name": "Daimta",
    "given-name": "Damio",
    "family-name-kana": "ダミータ",
    "given-name-kana": "ダミーオ",
    "sex-enum": 0,
    "bday-day": 12,
    "bday-month": 3,
    "bday-year": 1998,
    tel: "09012345678",
    "postal-code": "1020094",
    "address-level1": "Tokyo",
    "address-level2": "Chiyoda-ku,",
    "address-level3": "Kioi-cho,1-2",
    "address-level4": "Tokyo Garden terrace Kioi-cho,",
  },
  {
    // 6
    "family-name": "1234",
    "given-name": "4321",
    "family-name-kana": "ダミータ",
    "given-name-kana": "ダミーオ",
    "sex-enum": 1,
    "bday-year": 1998,
    tel: "090-1234-5678",
    email: "dummy_39@yahoo.co.jp",
    "address-level1": "ﾄｳｷｮｳﾄ",
    "address-level2": "ﾁﾖﾀﾞｸ",
    "address-level3": "ｷｵｲﾁｮｳ1-2",
    "address-level4": "ﾄｳｷｮｳｶﾞｰﾃﾞﾝﾃﾗｽｷｵｲﾁｮｳ",
  },
  {
    // 7
    "family-name": "ﾀﾞﾐｰﾀ",
    "given-name": "ﾀﾞﾐｵ",
    "family-name-kana": "ダミータ",
    "given-name-kana": "ダミーオ",
    "sex-enum": 2,
    "bday-month": 3,
    tel: "09012345678090123456780901234567809012345678090123456780901234567809012345678090123456780901234567809012345678090123456780901234567809012345678090123456780901234567809012345678090123456780901234567809",
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "1020094",
  },
  {
    // 8
    "family-name": "ダミ！？",
    "given-name": "ダミ夫@",
    "family-name-kana": "ダミータ",
    "given-name-kana": "ダミーオ",
    "sex-enum": 3,
    "bday-day": 12,
    "bday-year": 1998,
    tel: "09012345678",
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "1020094",
    "address-level1": "🍀",
    "address-level2": "🍀🍀",
    "address-level3": "🍀🍀🍀",
    "address-level4": "🍀🍀🍀🍀",
  },
  {
    // 9
    "family-name": "🐶🐶🐶",
    "given-name": "ダミ💚",
    "family-name-kana": "ダミータ",
    "given-name-kana": "ダミーオ",
    "sex-enum": 0,
    "bday-day": 12,
    "bday-month": 3,
    "bday-year": 1998,
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "102-0094",
    "address-level1":
      "東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都東京都",
    "address-level2":
      "千代田区千代田区千代田区千代田区千代田区千代田区千代田区千代田区千代田区千代田区千代田区千代田区千代田区千",
    "address-level3":
      "紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2紀尾井町1-2",
    "address-level4":
      "東京ガーデンテラス紀尾井町東京ガーデンテラス紀尾井町東京ガーデンテラス紀尾井町東京ガーデンテラス紀尾井町東京ガーデンテラス紀尾井町東京ガーデンテラス紀尾井町東京ガーデンテラス紀尾井町",
  },
  {
    // 10
    "family-name":
      "ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田ダミー田",
    "given-name":
      "ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫ダミー夫",
    "family-name-kana":
      "ダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータダミータ",
    "given-name-kana":
      "ダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオダミーオ",
    "sex-enum": 1,
    "bday-day": 12,
    "bday-month": 3,
    "bday-year": 1998,
    tel: "09012345678",
    email: "dummy_39@yahoo.co.jp",
    "postal-code": "N5X 1N7",
    "address-level2": "千代田区",
    "address-level3": "紀尾井町1-2",
    "address-level4": "東京ガーデンテラス紀尾井町",
  },
];
