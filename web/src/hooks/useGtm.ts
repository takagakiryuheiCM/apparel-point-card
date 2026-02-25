import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import useSWRImmutable from "swr/immutable";
import type { MemberResponse } from "@/generated/api/@types";

let trafficSource: string | null = null;

type UserProperty = {
  membership_stage: string | null;
  traffic_source: string | null;
};

export const useGtm = () => {
  const { dataLayer = [] } = window;

  const [searchParams] = useSearchParams();

  trafficSource = searchParams.get("traffic_source") ?? "url";

  const { data: initialized = false, mutate: setInitialized } =
    useSWRImmutable<boolean>("gtmInitialized", null, {
      fallbackData: false,
    });

  const setUserId = useCallback(
    (userId: string) => {
      dataLayer.push({ user_id: userId });
    },
    [dataLayer],
  );

  const setUserProperty = useCallback(
    (property: Partial<UserProperty>) => {
      // 最新のgtm_user_propertyを取得
      const currentProperty = dataLayer
        .concat()
        .reverse()
        .find((d) => Object.keys(d).includes("gtm_user_property")) as
        | { gtm_user_property: UserProperty }
        | undefined;

      dataLayer.push({
        gtm_user_property: {
          ...(currentProperty?.gtm_user_property ?? {}),
          ...property,
        },
      });
    },
    [dataLayer],
  );

  const initializeGtm = useCallback(
    async (member?: MemberResponse) => {
      if (initialized) return;

      if (member != null && member.membersNumber != null) {
        setUserId(member.membersNumber);
      }

      setUserProperty({
        membership_stage: member?.status ?? null,
        traffic_source: trafficSource,
      });

      dataLayer.push({
        event: "gtm_custom_page_view",
      });

      await setInitialized(true);
    },
    [dataLayer, initialized, setInitialized, setUserId, setUserProperty],
  );

  const sendCustomEvent = useCallback(
    (eventName: string, errorType?: string) => {
      dataLayer.push({
        event: "gtm_custom_event",
        event_name: eventName,
        error_type: errorType,
      });
    },
    [dataLayer],
  );

  const sendErrorEvent = useCallback(
    (errorType: string) => sendCustomEvent("error", errorType),
    [sendCustomEvent],
  );

  const sendAccountCenterEvent = useCallback(
    () => sendCustomEvent("account_center"),
    [sendCustomEvent],
  );

  const sendAccountCenterInputEvent = useCallback(
    () => sendCustomEvent("account_center_input"),
    [sendCustomEvent],
  );

  const sendAccountConversionEvent = useCallback(
    () => sendCustomEvent("account_conversion"),
    [sendCustomEvent],
  );

  // 本来この関数を利用して送信したいのだが、リアクトのコンポーネント外で
  // LINEに戻る処理を実行しているため、hooksが利用できない
  const sendReturnToLineEvent = useCallback(
    () => sendCustomEvent("return_to_line"),
    [sendCustomEvent],
  );

  return {
    initialized,
    initializeGtm,
    setUserId,
    sendErrorEvent,
    sendAccountCenterEvent,
    sendAccountCenterInputEvent,
    sendAccountConversionEvent,
    sendReturnToLineEvent,
  };
};
