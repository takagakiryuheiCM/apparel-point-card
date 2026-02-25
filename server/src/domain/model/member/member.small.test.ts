import { TemporaryMember, OfficialMember } from "./member";

describe("TemporaryMember", () => {
  const temporaryMember = new TemporaryMember({
    id: "Ub89fd0cfa747bf4f897980373b63c59a",
    membersNumber: "3000021447577",
    issuedAt: new Date("2021-01-01T00:00:00.000Z"),
  });

  test("[正常系]プロパティが正しく設定されていること", () => {
    expect(temporaryMember.id).toBe("Ub89fd0cfa747bf4f897980373b63c59a");
    expect(temporaryMember.membersNumber).toBe("3000021447577");
    expect(temporaryMember.status).toBe("TEMPORARY");
    expect(temporaryMember.issuedAt).toEqual(
      new Date("2021-01-01T00:00:00.000Z"),
    );
  });

  test("[正常系]completeRegistrationメソッドが正しく動作すること", () => {
    expect(
      temporaryMember.completeRegistration({
        customerCode: "0001",
      }),
    ).toEqual(
      new OfficialMember({
        id: "Ub89fd0cfa747bf4f897980373b63c59a",
        membersNumber: "3000021447577",
        issuedAt: new Date("2021-01-01T00:00:00.000Z"),
        registeredAt: expect.any(Date),
        customerCode: "0001",
      }),
    );
  });
});

describe("OfficialMember", () => {
  const officialMember = new OfficialMember({
    id: "Ub89fd0cfa747bf4f897980373b63c59a",
    membersNumber: "3000021447577",
    issuedAt: new Date("2021-01-01T00:00:00.000Z"),
    registeredAt: new Date("2021-01-02T00:00:00.000Z"),
    customerCode: "C0001",
  });

  test("[正常系]プロパティが正しく設定されていること", () => {
    expect(officialMember.id).toBe("Ub89fd0cfa747bf4f897980373b63c59a");
    expect(officialMember.membersNumber).toBe("3000021447577");
    expect(officialMember.status).toBe("OFFICIAL");
    expect(officialMember.issuedAt).toEqual(
      new Date("2021-01-01T00:00:00.000Z"),
    );
    expect(officialMember.registeredAt).toEqual(
      new Date("2021-01-02T00:00:00.000Z"),
    );
    expect(officialMember.customerCode).toBe("C0001");
  });
});
