import { Router, RequestHandler } from "express";
import type { Container } from "inversify";
import { buildCreateAuthorizationUrlHandler } from "./create-authorization-url-handler";

export const buildAuthorizationRouter = ({
  container,
}: {
  container: Container;
}) => {
  const authorizationRouter = Router({ mergeParams: true });

  authorizationRouter.post(
    "/authorization-url",
    buildCreateAuthorizationUrlHandler({ container }) as RequestHandler,
  );

  return authorizationRouter;
};
