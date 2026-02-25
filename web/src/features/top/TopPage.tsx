import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/Button";
import { MembersCard } from "@/features/member-card/";
import { useMemberIntegration } from "@/features/member-integration/";
import type { MemberResponse } from "@/generated/api/@types";
import { useMemberQuery } from "@/hooks/useMemberQuery";
import { useTemporaryMemberMutation } from "@/hooks/useTemporaryMemberMutation";
import { routePaths } from "@/routes";
import { buildAppTitle } from "@/utils/string";

export type TopPageViewProps = {
  member: MemberResponse;
};

export const TopPageView = ({
  member: { status, point, membersNumber },
}: TopPageViewProps): JSX.Element => {
  const [_, { startMemberIntegration }] = useMemberIntegration();
  const navigate = useNavigate();

  const integrateMyMember = () => {
    void startMemberIntegration();
  };

  return (
    <>
      <Helmet>
        <title>{buildAppTitle("会員証LINEミニアプリ")}</title>
      </Helmet>

      <div className="px-5">
        <div className="pt-5" data-testid="TopPage">
          <MembersCard
            status={status}
            point={point}
            membersNumber={membersNumber}
          />
        </div>

        {status === "OFFICIAL" && (
          <div className="pt-6">
            <Button
              variant="contained"
              property="primary"
              onClick={() => {
                navigate(routePaths.memberEdit);
              }}
            >
              会員情報を編集する
            </Button>
          </div>
        )}

        {status === "TEMPORARY" && (
          <>
            <div className="pt-6">
              <Button
                variant="contained"
                property="primary"
                onClick={() => {
                  navigate(routePaths.memberRegistration);
                }}
              >
                本会員登録する
              </Button>
            </div>
            <div className="pt-4">
              <Button
                variant="outlined"
                property="primary"
                onClick={integrateMyMember}
              >
                既にアカウントをお持ちの方はこちら
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
};

export const FirstTimeTopPage = (): JSX.Element => {
  const { data: member } = useTemporaryMemberMutation();
  return <TopPageView member={member} />;
};

export const TopPage = (): JSX.Element => {
  const { data: member } = useMemberQuery();

  if (member == null) {
    return <FirstTimeTopPage />;
  }

  return <TopPageView member={member} />;
};
