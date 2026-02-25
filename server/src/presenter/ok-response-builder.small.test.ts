import { temporaryMemberDummyFrom } from "@/domain/model/member/member.dummy";
import { buildOkResponseBuilder } from "@/presenter/ok-response-builder";
import type { RegisterTemporaryMemberUseCaseOutput } from "@/use-case/register-temporary-member-use-case";

describe("okResponseBuilderのテスト", () => {
  const okResponseBuilder = buildOkResponseBuilder(
    ({ member }: RegisterTemporaryMemberUseCaseOutput) => ({
      id: member.id,
      status: member.status,
      membersNumber: member.membersNumber,
      point: 0,
    }),
  );

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("[正常系]200が返却されること", () => {
    const temporaryMemberDummy = temporaryMemberDummyFrom();
    const output: RegisterTemporaryMemberUseCaseOutput = {
      member: temporaryMemberDummy,
    };

    const actual = okResponseBuilder(output);

    expect(actual).toStrictEqual({
      httpStatus: 200,
      body: {
        id: temporaryMemberDummy.id,
        status: temporaryMemberDummy.status,
        membersNumber: temporaryMemberDummy.membersNumber,
        point: 0,
      },
    });
  });
});
