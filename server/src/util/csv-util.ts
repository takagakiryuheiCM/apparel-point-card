import Papa from "papaparse";

/**
 * JsonをCSVに変換する
 */
export const jsonToCsv = (objects: object[]): string | undefined => {
  if (objects.length === 0 || objects[0] == null) {
    return undefined;
  }
  const header = Object.keys(objects[0]);
  return Papa.unparse({
    fields: header,
    data: objects,
  });
};

export const csvToJson = ({
  csv,
  header,
}: {
  csv: string;
  header: boolean;
}): object[] =>
  Papa.parse(csv, {
    header,
    skipEmptyLines: true,
  }).data as object[];
