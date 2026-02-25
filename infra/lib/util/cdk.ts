import { StageName } from "@classmethod/aws-util";
import { Construct } from "constructs";

/**
 * Construct の NodePath から ConstructId を取り出す
 * @param コンストラクトオブジェクト
 * @returns コンストラクト ID
 * @example "dev-cdk-serverless-api-sample-MainStack/Dynamodb/CompaniesTable" という NodePath から "CompaniesTable" を取り出す
 */
export const getConstructId = (construct: Construct): string => {
  const tableNodePath = construct.node.path;
  const parts = tableNodePath.split("/");
  return parts[parts.length - 1];
};

type FormatResourceNameOptions = {
  construct: Construct;
  stageName: StageName;
  name: string;
  includeDeveloperId?: boolean; // デフォルト: false、trueの場合開発者固有のIDもリソース名に含める
  useSuffixStyle?: boolean; // デフォルト: false、trueの場合prefixではなくsuffixをリソース名を付与する
};
export const formatResourceName = ({
  construct,
  stageName,
  name,
  includeDeveloperId = false,
  useSuffixStyle = false,
}: FormatResourceNameOptions): string => {
  let stage = "";
  if (stageName !== "PRD") {
    stage = useSuffixStyle
      ? `-${stageName.toLocaleLowerCase()}`
      : `${stageName.toLocaleLowerCase()}-`;
  }

  let developerId = "";
  const developerIdContext =
    (construct.node.tryGetContext("developerId") as string | undefined) ?? "";
  if (includeDeveloperId && stageName === "DEV" && developerIdContext !== "") {
    developerId = useSuffixStyle
      ? `-${developerIdContext.toLocaleLowerCase()}`
      : `${developerIdContext.toLocaleLowerCase()}-`;
  }

  return useSuffixStyle
    ? `${name}${stage}${developerId}`
    : `${stage}${developerId}${name}`;
};

/**
 * cdk deploy時に開発者固有のIDが設定されているかどうかを判定する
 * @param construct
 */
export const isInDevelopersStack = (construct: Construct): boolean => {
  const developerIdContext =
    (construct.node.tryGetContext("developerId") as string | undefined) ?? "";
  return developerIdContext !== "";
};
