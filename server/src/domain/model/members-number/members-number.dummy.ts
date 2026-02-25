import { MembersNumber } from "./members-number";
import { getDummyMembersNumber } from "@/util/testing-util/dummy-data";

export const membersNumberDummyFrom = (
  props?: Partial<MembersNumber>,
): MembersNumber => {
  return new MembersNumber({
    membersNumber: props?.membersNumber ?? getDummyMembersNumber(),
    ...props,
  });
};
