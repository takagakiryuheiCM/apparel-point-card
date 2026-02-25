import { Stack, StackProps, Duration } from "aws-cdk-lib";
import * as iam from "aws-cdk-lib/aws-iam";
import { Construct } from "constructs";

export type GithubActionsOidcStackProps = StackProps & {
  repositoryName: string;
};

export class GithubActionsOidcStack extends Stack {
  constructor(
    scope: Construct,
    id: string,
    props: GithubActionsOidcStackProps,
  ) {
    super(scope, id, props);

    const provider = new iam.OpenIdConnectProvider(
      this,
      "OpenIdConnectProvider",
      {
        url: "https://token.actions.githubusercontent.com",
        clientIds: ["sts.amazonaws.com"],
      },
    );

    const role = new iam.Role(this, "DeployRole", {
      roleName: "DeployRole",
      maxSessionDuration: Duration.hours(2),
      assumedBy: new iam.WebIdentityPrincipal(
        provider.openIdConnectProviderArn,
        {
          StringEquals: {
            "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          },
          StringLike: {
            "token.actions.githubusercontent.com:sub": `repo:${props.repositoryName}:*`,
          },
        },
      ),
    });
    role.addManagedPolicy(
      iam.ManagedPolicy.fromAwsManagedPolicyName("AdministratorAccess"),
    );
  }
}
