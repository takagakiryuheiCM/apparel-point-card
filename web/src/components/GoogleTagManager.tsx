import { useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { config } from "@/config";
import { LoadingPage } from "@/features/loading";
import { useGtm } from "@/hooks/useGtm";
import { useMemberQuery } from "@/hooks/useMemberQuery";
import { routePaths } from "@/routes";

export const GTM_PAGE_TITLES = {
  [routePaths.home]: "membership_card",
  [routePaths.memberIntegrate]: "login",
  [routePaths.memberRegistration]: "signup_input",
  [routePaths.memberRegistrationConfirmation]: "signup_confirm",
  [routePaths.memberRegistrationComplete]: "signup_complete",
  [routePaths.memberEdit]: "member_edit",
  [routePaths.memberEditComplete]: "member_edit_complete",
} as const;

type GoogleTagManagerProps = {
  children: React.ReactNode;
};

export const GoogleTagManager = ({ children }: GoogleTagManagerProps) => {
  const {
    data: member,
    isLoading,
    isValidating,
  } = useMemberQuery({ suspense: false });
  const { initialized, initializeGtm } = useGtm();

  useEffect(() => {
    if (isLoading || isValidating) return;
    void initializeGtm(member ?? undefined);
  }, [initializeGtm, isLoading, isValidating, member]);

  if (!initialized) {
    return (
      <>
        <Helmet>
          <script>
            {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','${config.gtmId}');

            dataLayer.push({
              page_titles: ${JSON.stringify(GTM_PAGE_TITLES)}
            });
          `}
          </script>
        </Helmet>
        <LoadingPage />
      </>
    );
  }

  return children;
};
