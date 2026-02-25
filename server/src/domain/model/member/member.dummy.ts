import { OfficialMember, TemporaryMember } from "./member";
import {
  getDummyCustomerCode,
  getDummyDate,
  getDummyLineUserId,
  getDummyMembersNumber,
} from "@/util/testing-util/dummy-data";

export const temporaryMemberDummyFrom = (
  props?: Partial<TemporaryMember>,
): TemporaryMember =>
  new TemporaryMember({
    id: getDummyLineUserId(),
    membersNumber: getDummyMembersNumber(),
    issuedAt: getDummyDate(),
    ...props,
  });

export const officialMemberDummyFrom = (
  props?: Partial<OfficialMember>,
): OfficialMember =>
  new OfficialMember({
    id: getDummyLineUserId(),
    membersNumber: getDummyMembersNumber(),
    issuedAt: getDummyDate(),
    registeredAt: getDummyDate(),
    customerCode: getDummyCustomerCode(),
    ...props,
  });

export const memberDummyFrom = (): OfficialMember | TemporaryMember => {
  const id = getDummyLineUserId();
  const membersNumber = getDummyMembersNumber();

  return Math.random() < 0.5
    ? temporaryMemberDummyFrom({
        id,
        membersNumber,
      })
    : officialMemberDummyFrom({
        id,
        membersNumber,
      });
};
