import { MembersNumber } from "./members-number";

describe("MembersNumber", () => {
  const membersNumberInstance = new MembersNumber({
    membersNumber: "3000021447577",
    unUsedNumber: "3000021447577",
  });

  test("[正常系]プロパティが正しく設定されていること", () => {
    expect(membersNumberInstance.membersNumber).toBe("3000021447577");
    expect(membersNumberInstance.unUsedNumber).toBe("3000021447577");
  });
});
