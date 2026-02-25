import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/Button";
import { Layout } from "@/components/Layout";
import { routePaths } from "@/routes";
import { buildAppTitle } from "@/utils/string";

export const MemberEditCompletePage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Helmet>
        <title>{buildAppTitle("会員情報編集の完了")}</title>
      </Helmet>
      <Layout>
        <section className="flex flex-col gap-4 px-4 pt-8">
          <h1 className="text-14ptW6 font-bold">
            会員登録の編集が完了しました
          </h1>
          <p className="text-14ptW3">
            お客様の情報を編集しました。引き続き会員証をご利用いただけます。
          </p>
          <Button
            property="primary"
            variant="contained"
            onClick={() => {
              navigate(routePaths.home);
            }}
          >
            会員証へ進む
          </Button>
        </section>
      </Layout>
    </>
  );
};
