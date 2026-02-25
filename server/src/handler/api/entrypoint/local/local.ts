import "./configure";
import { registerContainer } from "@/di-container/register-container";
import { LOGGER } from "@/di-container/service-id";
import type { Logger } from "@/domain/support/logger";
import { buildApp } from "../../app";

const container = registerContainer({});
const logger = container.get<Logger>(LOGGER);

const app = buildApp({ container });

const port = 8080;
logger.info(`Express is initialized. port is ${port}.`);
app.listen(port);
