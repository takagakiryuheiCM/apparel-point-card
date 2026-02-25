import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/Button";
import { Layout } from "@/components/Layout";
import { routePaths } from "@/routes";
import { buildAppTitle } from "@/utils/string";

export const MemberRegistrationCompletePage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>{buildAppTitle("新規会員登録の完了")}</title>
      </Helmet>
      <Layout>
        <section className="flex flex-col gap-4 px-4 pt-8">
          <h1 className="text-14ptW6">会員登録が完了しました</h1>
          <p className="text-14ptW3">
            お客様の情報を登録しました。会員証をご利用いただけます。
          </p>
          <Button
            property="primary"
            variant="contained"
            onClick={() => {
              navigate(routePaths.home, { replace: true });
            }}
          >
            会員証へ進む
          </Button>
        </section>
      </Layout>
    </>
  );
};
