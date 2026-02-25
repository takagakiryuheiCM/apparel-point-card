import { Router, RequestHandler } from "express";
import type { Container } from "inversify";
import { buildGetMeHandler } from "./get-me-handler";
import { buildIntegrateMeHandler } from "./integrate-me-handler";
import { buildRegisterOfficialMemberHandler } from "./register-official-member-handler";
import { buildRegisterTemporaryMemberHandler } from "./register-temporary-member-handler";
import { buildUpdateMeHandler } from "./update-me-handler";

export const buildMembersRouter = ({ container }: { container: Container }) => {
  const membersRouter = Router({ mergeParams: true });

  membersRouter.post(
    "/me/integrate/",
    buildIntegrateMeHandler({ container }) as RequestHandler,
  );
  membersRouter.post(
    "/me/definitive-registration",
    buildRegisterOfficialMemberHandler({ container }) as RequestHandler,
  );

  membersRouter.get("/me", buildGetMeHandler({ container }) as RequestHandler);

  membersRouter.patch(
    "/me",
    buildUpdateMeHandler({ container }) as RequestHandler,
  );

  membersRouter.post(
    "/",
    buildRegisterTemporaryMemberHandler({ container }) as RequestHandler,
  );

  return membersRouter;
};
