import { Helmet } from "react-helmet-async";
import { Layout } from "@/components/Layout";
import { buildAppTitle } from "@/utils/string";

export const ExternalBrowserWarningPage = (): JSX.Element => {
  return (
    <>
      <Helmet>
        <title>{buildAppTitle("外部ブラウザ")}</title>
      </Helmet>
      <Layout>
        <main
          data-testid="externalBrowserWarningPage"
          className="flex flex-col gap-4 px-4 pt-8"
        >
          <h1 className="text-14ptW6">LINEアプリで開いてください</h1>
          <p className="text-14ptW3">
            LINE端末上で開いてください。このアプリはLINEアプリ内でのみご利用いただけます。
          </p>
        </main>
      </Layout>
    </>
  );
};
