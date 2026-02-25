import { Helmet } from "react-helmet-async";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useMemberIntegrationMutation } from "./hooks/useMemberIntegrationMutation";
import { Button } from "@/components/Button";
import { Layout } from "@/components/Layout";
import { routePaths } from "@/routes";
import { ViewableError, errorAction } from "@/utils/errors";
import { buildAppTitle } from "@/utils/string";

export type MemberIntegrationPageViewProps = {
  isLoading: boolean;
};

export const MemberIntegrationPageView = (): JSX.Element => {
  const navigate = useNavigate();

  return (
    <Layout>
      <main className="flex w-full flex-col justify-center gap-4 px-4 pt-8">
        <span className="text-14ptW6">会員統合が完了しました</span>
        <span className="text-14ptW3">
          お客様の情報を統合しました。会員証をご利用いただけます
        </span>
        <Button
          variant="contained"
          property="primary"
          onClick={() => navigate(routePaths.home)}
        >
          会員証へ進む
        </Button>
      </main>
    </Layout>
  );
};

export const MemberIntegrationPage = (): React.ReactNode => {
  const [params] = useSearchParams();
  const code = params.get("code");
  const state = params.get("state");

  if (code === null || state === null) {
    throw new ViewableError("会員統合処理に失敗しました", {
      messageDescription: "トップページから再度お試しください",
      code: "LACK_OF_CODE_OR_STATE",
      errorActions: [errorAction.backToTopPage],
    });
  }
  useMemberIntegrationMutation({ code, state });

  return (
    <>
      <Helmet>
        <title>{buildAppTitle("会員統合")}</title>
      </Helmet>
      <MemberIntegrationPageView />
    </>
  );
};
