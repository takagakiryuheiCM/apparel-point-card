import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { S3Client } from "@aws-sdk/client-s3";
import { SESClient } from "@aws-sdk/client-ses";
import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { StageNames } from "@classmethod/aws-util";
import { Container } from "inversify";
import { unwrapEnv } from "./env-util";
import * as serviceId from "./service-id";
import { AuthorizationStateRepository } from "@/domain/model/authorization-state/authorization-state-repository";
import { LineAuthClientDummyForLoadTesting } from "@/domain/support/api-client/line-auth-client.dummy";
import { LineAuthClientImpl } from "@/infrastructure/api-client/line-auth-client";
import { MailClientImpl } from "@/infrastructure/api-client/mail-client";
import { MemberSystemClientImpl } from "@/infrastructure/api-client/member-system-client";
import { OAuth2ClientImpl } from "@/infrastructure/api-client/oauth2-client";
import { type LogLevel, LoggerImpl } from "@/infrastructure/logger";
import { AnalyzableMemberRepositoryImpl } from "@/infrastructure/repository/analyzable-member-repository";
import { AuthorizationStateRepositoryImpl } from "@/infrastructure/repository/authorization-state-repository";
import { MemberRepositoryImpl } from "@/infrastructure/repository/member-repository";
import { MembersNumberRepositoryImpl } from "@/infrastructure/repository/members-number-repository";
import { buildErrorResponseBuilder } from "@/presenter/error-response-builder";
import { CreateAuthorizationUrlUseCaseImpl } from "@/use-case/create-authorization-url-use-case";
import { ExportAnalyzableMemberUseCaseImpl } from "@/use-case/export-analyzable-member-use-case";
import { GetMeUseCaseImpl } from "@/use-case/get-me-use-case";
import { IntegrateMeUseCaseImpl } from "@/use-case/integrate-me-use-case";
import { RegisterOfficialMemberUseCaseImpl } from "@/use-case/register-official-member-use-case";
import { RegisterTemporaryMemberUseCaseImpl } from "@/use-case/register-temporary-member-use-case";
import { UpdateOfficialMemberUseCaseImpl } from "@/use-case/update-official-member-use-case";

const region = "ap-northeast-1";

/**
 * DIコンテナに値を登録し、そのDIコンテナを返す
 *
 * @returns {Container} DIコンテナ
 */
export const registerContainer = ({
  ddb,
  s3,
}: {
  ddb?: DynamoDBClient;
  s3?: S3Client;
}): Container => {
  const container = new Container();

  /**
   * 環境変数
   * アルファベット順に記述
   */
  container
    .bind(serviceId.ANALYZABLE_MEMBER_BUCKET_NAME)
    .toDynamicValue(() => unwrapEnv("ANALYZABLE_MEMBER_BUCKET_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.AUTHORIZATION_STATE_TABLE_NAME)
    .toDynamicValue(() => unwrapEnv("AUTHORIZATION_STATE_TABLE_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.IS_LINE_AUTH_CLIENT_DUMMIED)
    .toDynamicValue(() => unwrapEnv("IS_LINE_AUTH_CLIENT_DUMMIED"))
    .inSingletonScope();
  container
    .bind(serviceId.LINE_APP_ALLOW_ORIGINS)
    .toDynamicValue(() => unwrapEnv("LINE_APP_ALLOW_ORIGINS"))
    .inSingletonScope();
  container
    .bind(serviceId.LINE_CHANNEL_IDS)
    .toDynamicValue(() => unwrapEnv("LINE_CHANNEL_IDS"))
    .inSingletonScope();
  container
    .bind(serviceId.LOG_LEVEL)
    .toDynamicValue(() => unwrapEnv("LOG_LEVEL"))
    .inSingletonScope();
  container
    .bind(serviceId.MEMBERS_NUMBER_TABLE_NAME)
    .toDynamicValue(() => unwrapEnv("MEMBERS_NUMBER_TABLE_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.MEMBER_SYSTEM_API_KEY)
    .toDynamicValue(() => unwrapEnv("MEMBER_SYSTEM_API_KEY"))
    .inSingletonScope();
  container
    .bind(serviceId.MEMBER_SYSTEM_API_URL)
    .toDynamicValue(() => unwrapEnv("MEMBER_SYSTEM_API_URL"))
    .inSingletonScope();
  container
    .bind(serviceId.MEMBER_TABLE_NAME)
    .toDynamicValue(() => unwrapEnv("MEMBER_TABLE_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.OAUTH2_AUTHORIZATION_ENDPOINT_URL)
    .toDynamicValue(() => unwrapEnv("OAUTH2_AUTHORIZATION_ENDPOINT_URL"))
    .inSingletonScope();
  container
    .bind(serviceId.OAUTH2_CLIENT_ID)
    .toDynamicValue(() => unwrapEnv("OAUTH2_CLIENT_ID"))
    .inSingletonScope();
  container
    .bind(serviceId.OAUTH2_CLIENT_SECRET)
    .toDynamicValue(() => unwrapEnv("OAUTH2_CLIENT_SECRET"))
    .inSingletonScope();
  container
    .bind(serviceId.OAUTH2_REDIRECT_URI)
    .toDynamicValue(() => unwrapEnv("OAUTH2_REDIRECT_URI"))
    .inSingletonScope();
  container
    .bind(serviceId.OAUTH2_TOKEN_ENDPOINT_URL)
    .toDynamicValue(() => unwrapEnv("OAUTH2_TOKEN_ENDPOINT_URL"))
    .inSingletonScope();
  container
    .bind(serviceId.OPEN_API_FILE_NAME)
    .toDynamicValue(() => unwrapEnv("OPEN_API_FILE_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.SERVICE_NAME)
    .toDynamicValue(() => unwrapEnv("SERVICE_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.STAGE_NAME)
    .toDynamicValue(() => unwrapEnv("STAGE_NAME"))
    .inSingletonScope();

  container
    .bind(serviceId.MAIL_FROM_DOMAIN_NAME)
    .toDynamicValue(() => unwrapEnv("MAIL_FROM_DOMAIN_NAME"))
    .inSingletonScope();
  container
    .bind(serviceId.MAIL_CONFIGURATION_SET_NAME)
    .toDynamicValue(() => unwrapEnv("MAIL_CONFIGURATION_SET_NAME"))
    .inSingletonScope();

  /**
   * ユーティリティ
   */
  container
    .bind(serviceId.LOGGER)
    .toDynamicValue(
      () =>
        new LoggerImpl({
          logLevel: container.get<string>(serviceId.LOG_LEVEL) as LogLevel,
          serviceName: container.get<string>(serviceId.SERVICE_NAME),
        }),
    )
    .inSingletonScope();

  /**
   * AWS SDK
   */
  container
    .bind(serviceId.DYNAMODB_CLIENT)
    .toDynamicValue(() => {
      if (ddb != null) {
        return ddb;
      }
      return new DynamoDBClient({
        region,
      });
    })
    .inSingletonScope();
  container
    .bind(serviceId.DYNAMODB_DOCUMENT_CLIENT)
    .toDynamicValue((ctx) =>
      DynamoDBDocumentClient.from(
        ctx.container.get<DynamoDBClient>(serviceId.DYNAMODB_CLIENT),
      ),
    )
    .inSingletonScope();
  container
    .bind(serviceId.S3_CLIENT)
    .toDynamicValue(() => {
      if (s3 != null) {
        return s3;
      }
      return new S3Client({
        region,
      });
    })
    .inSingletonScope();

  container
    .bind(serviceId.SES_CLIENT)
    .toDynamicValue(() => {
      return new SESClient({
        region,
      });
    })
    .inSingletonScope();

  /**
   * リポジトリ
   */
  container
    .bind(serviceId.MEMBER_REPOSITORY)
    .toDynamicValue(
      (ctx) =>
        new MemberRepositoryImpl({
          ddbDoc: ctx.container.get<DynamoDBDocumentClient>(
            serviceId.DYNAMODB_CLIENT,
          ),
          memberTableName: ctx.container.get<string>(
            serviceId.MEMBER_TABLE_NAME,
          ),
          logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
        }),
    )
    .inSingletonScope();
  container.bind(serviceId.MEMBERS_NUMBER_REPOSITORY).toDynamicValue(
    (ctx) =>
      new MembersNumberRepositoryImpl({
        ddbDoc: ctx.container.get<DynamoDBDocumentClient>(
          serviceId.DYNAMODB_CLIENT,
        ),
        membersNumberTableName: ctx.container.get<string>(
          serviceId.MEMBERS_NUMBER_TABLE_NAME,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.AUTHORIZATION_STATE_REPOSITORY).toDynamicValue(
    (ctx) =>
      new AuthorizationStateRepositoryImpl({
        authorizationStateTableName: ctx.container.get<string>(
          serviceId.AUTHORIZATION_STATE_TABLE_NAME,
        ),
        ddbDoc: ctx.container.get<DynamoDBDocumentClient>(
          serviceId.DYNAMODB_CLIENT,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.ANALYZABLE_MEMBER_REPOSITORY).toDynamicValue(
    (ctx) =>
      new AnalyzableMemberRepositoryImpl({
        bucketName: ctx.container.get<string>(
          serviceId.ANALYZABLE_MEMBER_BUCKET_NAME,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
        s3Client: ctx.container.get<S3Client>(serviceId.S3_CLIENT),
      }),
  );

  /**
   * APIクライアント
   */
  container
    .bind(serviceId.LINE_AUTH_CLIENT)
    .toDynamicValue((ctx) => {
      if (
        ctx.container.get<string>(serviceId.STAGE_NAME) !== StageNames.PRD &&
        ctx.container.get<string>(serviceId.IS_LINE_AUTH_CLIENT_DUMMIED) ===
          "true"
      ) {
        return new LineAuthClientDummyForLoadTesting();
      }

      return new LineAuthClientImpl({});
    })
    .inSingletonScope();
  container
    .bind(serviceId.OAUTH2_CLIENT)
    .toDynamicValue((ctx) => {
      return new OAuth2ClientImpl({
        oauth2ClientId: ctx.container.get<string>(serviceId.OAUTH2_CLIENT_ID),
        redirectUri: ctx.container.get<string>(serviceId.OAUTH2_REDIRECT_URI),
        oauth2ClientSecret: ctx.container.get<string>(
          serviceId.OAUTH2_CLIENT_SECRET,
        ),
        oauth2AuthorizationEndpointUrl: ctx.container.get<string>(
          serviceId.OAUTH2_AUTHORIZATION_ENDPOINT_URL,
        ),
        oauth2TokenEndpointUrl: ctx.container.get<string>(
          serviceId.OAUTH2_TOKEN_ENDPOINT_URL,
        ),
      });
    })
    .inSingletonScope();
  container
    .bind(serviceId.MEMBER_SYSTEM_CLIENT)
    .toDynamicValue((ctx) => {
      return new MemberSystemClientImpl({
        memberSystemApiKey: ctx.container.get<string>(
          serviceId.MEMBER_SYSTEM_API_KEY,
        ),
        memberSystemApiUrl: ctx.container.get<string>(
          serviceId.MEMBER_SYSTEM_API_URL,
        ),
      });
    })
    .inSingletonScope();

  container
    .bind(serviceId.MAIL_CLIENT)
    .toDynamicValue((ctx) => {
      return new MailClientImpl({
        sesClient: ctx.container.get<SESClient>(serviceId.SES_CLIENT),
        fromDomainName: ctx.container.get<string>(
          serviceId.MAIL_FROM_DOMAIN_NAME,
        ),
        configurationSetName: ctx.container.get<string>(
          serviceId.MAIL_CONFIGURATION_SET_NAME,
        ),
      });
    })
    .inSingletonScope();

  /**
   * ユースケース
   */
  container.bind(serviceId.REGISTER_TEMPORARY_MEMBER_USE_CASE).toDynamicValue(
    (ctx) =>
      new RegisterTemporaryMemberUseCaseImpl({
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        membersNumberRepository: ctx.container.get<MembersNumberRepositoryImpl>(
          serviceId.MEMBERS_NUMBER_REPOSITORY,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.GET_ME_USE_CASE).toDynamicValue(
    (ctx) =>
      new GetMeUseCaseImpl({
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        memberSystemClient: ctx.container.get<MemberSystemClientImpl>(
          serviceId.MEMBER_SYSTEM_CLIENT,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.CREATE_AUTHORIZATION_URL_USE_CASE).toDynamicValue(
    (ctx) =>
      new CreateAuthorizationUrlUseCaseImpl({
        authorizationStateRepository:
          ctx.container.get<AuthorizationStateRepository>(
            serviceId.AUTHORIZATION_STATE_REPOSITORY,
          ),
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        oauth2Client: ctx.container.get<OAuth2ClientImpl>(
          serviceId.OAUTH2_CLIENT,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.INTEGRATE_ME_USE_CASE).toDynamicValue(
    (ctx) =>
      new IntegrateMeUseCaseImpl({
        authorizationStateRepository:
          ctx.container.get<AuthorizationStateRepository>(
            serviceId.AUTHORIZATION_STATE_REPOSITORY,
          ),
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        oauth2Client: ctx.container.get<OAuth2ClientImpl>(
          serviceId.OAUTH2_CLIENT,
        ),
        memberSystemClient: ctx.container.get<MemberSystemClientImpl>(
          serviceId.MEMBER_SYSTEM_CLIENT,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.REGISTER_OFFICIAL_MEMBER_USE_CASE).toDynamicValue(
    (ctx) =>
      new RegisterOfficialMemberUseCaseImpl({
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        memberSystemClient: ctx.container.get<MemberSystemClientImpl>(
          serviceId.MEMBER_SYSTEM_CLIENT,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.UPDATE_OFFICIAL_MEMBER_USE_CASE).toDynamicValue(
    (ctx) =>
      new UpdateOfficialMemberUseCaseImpl({
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        memberSystemClient: ctx.container.get<MemberSystemClientImpl>(
          serviceId.MEMBER_SYSTEM_CLIENT,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );
  container.bind(serviceId.EXPORT_ANALYZABLE_MEMBER_USE_CASE).toDynamicValue(
    (ctx) =>
      new ExportAnalyzableMemberUseCaseImpl({
        analyzableMemberRepository:
          ctx.container.get<AnalyzableMemberRepositoryImpl>(
            serviceId.ANALYZABLE_MEMBER_REPOSITORY,
          ),
        memberRepository: ctx.container.get<MemberRepositoryImpl>(
          serviceId.MEMBER_REPOSITORY,
        ),
        logger: ctx.container.get<LoggerImpl>(serviceId.LOGGER),
      }),
  );

  /**
   * レスポンスビルダー
   */
  container
    .bind(serviceId.ERROR_RESPONSE_BUILDER)
    .toDynamicValue(() => buildErrorResponseBuilder())
    .inSingletonScope();

  return container;
};
