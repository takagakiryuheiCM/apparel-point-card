import { DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";
import { MembersNumberRepositoryImpl } from "./members-number-repository";
import { MembersNumber } from "@/domain/model/members-number/members-number";
import {
  AlreadyUsedMembersNumberError,
  NotFoundUnusedMembersNumberError,
} from "@/domain/model/members-number/members-number-repository";
import { membersNumberDummyFrom } from "@/domain/model/members-number/members-number.dummy";
import { LoggerDummy } from "@/domain/support/logger/dummy";
import { getDummyMembersNumber } from "@/util/testing-util/dummy-data";

describe("MembersNumberRepositoryImpl", () => {
  describe("issue", () => {
    let membersNumberRepositoryImpl: MembersNumberRepositoryImpl;

    beforeEach(() => {
      membersNumberRepositoryImpl = new MembersNumberRepositoryImpl({
        ddbDoc: undefined as unknown as DynamoDBDocumentClient,
        membersNumberTableName: "dummy",
        logger: new LoggerDummy(),
      });
    });

    afterEach(() => {
      vi.clearAllMocks();
    });

    test("[正常系]未使用のメンバーズナンバーが取得できる", async () => {
      // モック
      const testMembersNumber = getDummyMembersNumber();
      const membersNumberDummy = membersNumberDummyFrom({
        membersNumber: testMembersNumber,
        unUsedNumber: testMembersNumber,
      });
      membersNumberRepositoryImpl.findSomeUnused = vi
        .fn()
        .mockResolvedValue([membersNumberDummy]);
      membersNumberRepositoryImpl.updateOnlyUnused = vi
        .fn()
        .mockResolvedValue(undefined);

      // 実行
      const actual = await membersNumberRepositoryImpl.issue();

      // 検証
      expect(actual).toStrictEqual(
        new MembersNumber({ membersNumber: testMembersNumber }),
      );
    });
    test("[正常系]未使用のメンバーズナンバーが複数件取得できる。並行する発行処理によりupdateOnlyUnusedに失敗しても別の番号で発行に成功する", async () => {
      // モック
      const testMembersNumber1 = getDummyMembersNumber();
      const testMembersNumber2 = getDummyMembersNumber();
      const membersNumberDummy1 = membersNumberDummyFrom({
        membersNumber: testMembersNumber1,
        unUsedNumber: testMembersNumber1,
      });
      const membersNumberDummy2 = membersNumberDummyFrom({
        membersNumber: testMembersNumber2,
        unUsedNumber: testMembersNumber2,
      });
      membersNumberRepositoryImpl.findSomeUnused = vi
        .fn()
        .mockResolvedValue([membersNumberDummy1, membersNumberDummy2]);
      membersNumberRepositoryImpl.updateOnlyUnused = vi
        .fn()
        .mockRejectedValueOnce(new AlreadyUsedMembersNumberError())
        .mockResolvedValue(undefined);

      // 実行
      const actual = await membersNumberRepositoryImpl.issue();

      // 検証
      expect(actual).toStrictEqual(
        new MembersNumber({
          membersNumber: testMembersNumber2,
        }),
      );
      expect(membersNumberRepositoryImpl.updateOnlyUnused).toBeCalledTimes(2);
    });
    test("[異常系]未使用のメンバーズナンバーリストが取得できない", async () => {
      // モック
      const expectedError = new Error();
      membersNumberRepositoryImpl.findSomeUnused = vi
        .fn()
        .mockRejectedValue(expectedError);

      // 検証
      await expect(membersNumberRepositoryImpl.issue()).rejects.toThrowError(
        expectedError,
      );
    });

    test("[異常系]未使用のメンバーズナンバーは取得できるが、並行する処理によりどれも使われてしまい発行できたナンバーがない", async () => {
      // モック
      const testMembersNumber = getDummyMembersNumber();
      membersNumberRepositoryImpl.findSomeUnused = vi.fn().mockResolvedValue([
        membersNumberDummyFrom({
          membersNumber: testMembersNumber,
          unUsedNumber: testMembersNumber,
        }),
      ]);
      membersNumberRepositoryImpl.updateOnlyUnused = vi
        .fn()
        .mockRejectedValue(new AlreadyUsedMembersNumberError());

      // 検証
      await expect(membersNumberRepositoryImpl.issue()).rejects.toThrowError(
        new NotFoundUnusedMembersNumberError(),
      );
    });

    test("[異常系]未使用のメンバーズナンバーが複数件取得できる。使用済みの更新処理で予期せぬエラーが発生", async () => {
      // モック
      const testMembersNumber1 = getDummyMembersNumber();
      const testMembersNumber2 = getDummyMembersNumber();
      const membersNumberDummy1 = membersNumberDummyFrom({
        membersNumber: testMembersNumber1,
        unUsedNumber: testMembersNumber1,
      });
      const membersNumberDummy2 = membersNumberDummyFrom({
        membersNumber: testMembersNumber2,
        unUsedNumber: testMembersNumber2,
      });
      const expectedError = new Error();
      membersNumberRepositoryImpl.findSomeUnused = vi
        .fn()
        .mockResolvedValue([membersNumberDummy1, membersNumberDummy2]);
      membersNumberRepositoryImpl.updateOnlyUnused = vi
        .fn()
        .mockRejectedValueOnce(expectedError)
        .mockResolvedValueOnce(undefined);

      // 検証
      await expect(membersNumberRepositoryImpl.issue()).rejects.toThrowError(
        expectedError,
      );
      expect(membersNumberRepositoryImpl.updateOnlyUnused).toBeCalledTimes(1);
    });
  });
});
