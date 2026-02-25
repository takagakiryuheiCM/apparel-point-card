import { useNavigate } from "react-router-dom";
import { ErrorPresenterView } from "./ErrorPresenter";
import { Button } from "@/components/Button";

export const NotFoundErrorPage = () => {
  const navigate = useNavigate();
  return (
    <ErrorPresenterView
      errorTitle="お探しのページが見つかりませんでした"
      errorDescription="URLが正しいかご確認ください。もしくは、会員証に戻り必要な情報をお探しください。"
    >
      <Button
        variant="contained"
        property="primary"
        onClick={() => navigate("/")}
      >
        会員証に戻る
      </Button>
    </ErrorPresenterView>
  );
};
