import serverlessExpress from "@codegenie/serverless-express";
import "source-map-support/register";
import type { APIGatewayProxyHandler } from "aws-lambda";
import { capturePromise } from "aws-xray-sdk";
import { initHandler } from "../../../init-handler";
import { buildApp } from "../../app";

const { container } = initHandler();
const app = buildApp({ container });
const serverlessExpressInstance = serverlessExpress({ app });
let captured = false;

export const handler: APIGatewayProxyHandler = (event, context, callback) => {
  if (!captured) {
    capturePromise();
    captured = true;
  }
  return serverlessExpressInstance(event, context, callback);
};
