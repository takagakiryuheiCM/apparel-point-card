import chunk from "lodash.chunk";
export const isEmptyArray = (array: ReadonlyArray<unknown>): boolean =>
  array.length === 0;

export const chunkArray = chunk;
