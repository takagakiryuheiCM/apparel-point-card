import { extendTailwindMerge } from "tailwind-merge";
import { createTV } from "tailwind-variants";

const isFontSize = (value: string) => {
  return /^[\d]+ptW[\d]$/.test(value);
};

const config = {
  override: {
    classGroups: {
      "font-size": [{ text: [isFontSize] }],
    },
  },
};

export const twMerge = extendTailwindMerge(config);
export const tv = createTV({
  twMergeConfig: config,
});
