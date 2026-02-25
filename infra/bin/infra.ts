#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import "source-map-support/register";
import { config } from "../config";
import { BudgetsAlertStack } from "../lib/stack/budgets-alert-stack";
import { GithubActionsOidcStack } from "../lib/stack/github-actions-oidc-stack";
import { ServerStack } from "../lib/stack/server-stack";
import { WebStack } from "../lib/stack/web-stack";
import { formatResourceName } from "../lib/util/cdk";

const app = new cdk.App();

const {
  stageName,
  repositoryName,
  slackWorkspaceId,
  budgetsAlertSlackChannelId,
} = config;

if (!["DEV", "STG", "PRD", "LOCAL"].includes(stageName)) {
  throw new Error("不明なステージで実行されています");
}

new GithubActionsOidcStack(
  app,
  formatResourceName({
    construct: app,
    stageName,
    name: "GitHubActionsOidcStack",
  }),
  {
    repositoryName,
  },
);

new WebStack(
  app,
  formatResourceName({
    construct: app,
    stageName,
    name: "WebStack",
    includeDeveloperId: true,
  }),
  {
    config,
  },
);

new ServerStack(
  app,
  formatResourceName({
    construct: app,
    stageName,
    name: "ServerStack",
    includeDeveloperId: true,
  }),
  {
    config,
  },
);

new BudgetsAlertStack(
  app,
  formatResourceName({ construct: app, stageName, name: "BudgetsAlertStack" }),
  {
    slackWorkspaceId,
    budgetsAlertSlackChannelId,
    env: { region: "us-east-1" },
  },
);
