import liff from "@line/liff";
import { routePaths } from "@/routes";

/**
 * 網羅性チェックに用いるエラー
 *
 * @see https://typescriptbook.jp/reference/statements/never#%E4%BE%8B%E5%A4%96%E3%81%AB%E3%82%88%E3%82%8B%E7%B6%B2%E7%BE%85%E6%80%A7%E3%83%81%E3%82%A7%E3%83%83%E3%82%AF
 */
export class ExhaustiveError extends Error {
  // eslint-disable-next-line @typescript-eslint/restrict-template-expressions
  constructor(value: never, message = `Unsupported type: ${value}`) {
    super(message);
  }
}

/**
 * ユーザーにどのような操作をしてもらうか
 * `onAction` に 画面遷移を実装する場合は `window.location.href = `を利用してください（ `react-router` を利用できません）
 */
export type ErrorAction = { buttonText: string; onAction: () => void };

type ViewableErrorOptions = ErrorOptions & {
  /** ユーザーに表示されるエラーメッセージ（説明文） */
  messageDescription?: string;
  /** エラーを投げる箇所ごとに一意なID、トレースしやすい文字列を設定する */
  code?: string;
  /**
   * ユーザーにどのような操作をしてもらうか
   * 定義順に画面の上から表示されます
   */
  errorActions?: ErrorAction[];
};

/**
 * 画面に表示可能なエラー。これがthrowされるとエラー画面が表示される
 * 第1引数はエラー画面にタイトルとして表示される
 * その他、いくつかエラー画面での設定が可能
 */
export class ViewableError extends Error {
  readonly messageTitle: string;
  readonly messageDescription: string | undefined;
  readonly code: string | undefined;
  readonly errorActions: ErrorAction[] | undefined;

  constructor(
    /** ユーザーに表示されるエラーメッセージ（タイトル） */
    messageTitle: string,
    options: ViewableErrorOptions | undefined,
  ) {
    super(messageTitle, options);

    this.messageTitle = messageTitle;
    this.messageDescription = options?.messageDescription;
    this.code = options?.code;
    this.errorActions = options?.errorActions;
  }
}

type ErrorToJsonResult = {
  name: string;
  message: string;
  stack?: string | undefined;
  cause: unknown;
  code?: unknown;
};

/**
 * ErrorをJSONシリアライズ可能なObjectに変換する
 *
 * @param {Error} error エラー
 * @returns {ErrorToJsonResult} JSONシリアライズ可能なエラー
 */
export const errorToJson = (error: Error): ErrorToJsonResult => ({
  name: error.name,
  message: error.message,
  stack: error.stack ?? undefined,
  cause: error.cause,
  code: "code" in error ? error.code : undefined,
});

// 401, 500以外は各自でハンドリングする必要があるため、定義しない
export class LineAuthenticationError extends ViewableError {
  constructor({ code }: { code: string }) {
    super("ログインセッションが切れました", {
      messageDescription: "再度アプリを開いてください",
      errorActions: [errorAction.closeApp],
      code,
    });
  }
}
export class InternalServerError extends ViewableError {}

export const errorAction = {
  closeApp: {
    buttonText: "LINEトーク画面に戻る",
    onAction: () => {
      // GTMイベント送信は useGtm が提供するメソッドで送信してるが、hooksなのでここでは使用できない
      // そのため送信処理を直接記述している
      window.dataLayer.push({
        event: "gtm_custom_event",
        event_name: "return_to_line",
      });
      liff.closeWindow();
    },
  },
  backToTopPage: {
    buttonText: "会員証に戻る",
    onAction: () => (window.location.href = routePaths.home),
  },
};

/**
 * 共通的なAPIレスポンスのハンドリングを行う
 */
export const responseToApiError = (
  response: Response,
  apiId: string,
): ViewableError => {
  if (response.status === 401) {
    return new LineAuthenticationError({ code: "RESPONSE_401 " + apiId });
  }

  if (response.status === 500) {
    return new InternalServerError("不明なエラーが発生しました", {
      messageDescription:
        "ご迷惑をおかけしております。しばらくお待ちいただくか、再度お試しください。",
      code: "RESPONSE_500 " + apiId,
      errorActions: [errorAction.closeApp],
    });
  }

  return new InternalServerError("不明なエラーが発生しました", {
    messageDescription:
      "ご迷惑をおかけしております。しばらくお待ちいただくか、再度お試しください。",
    code: "UNKNOWN_API_ERROR " + apiId,
    errorActions: [errorAction.closeApp],
  });
};
