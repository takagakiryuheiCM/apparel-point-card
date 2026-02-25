import { act, renderHook } from "@testing-library/react";
import { useSampleHook } from "./useSampleHook";
import { test, expect } from "@/testing-utils/vitestCustomMock";

describe("useCounter", () => {
  test("初期値確認", () => {
    const { result } = renderHook(() => useSampleHook(1));
    expect(result.current.count).toBe(1);
  });

  test("increment結果確認", () => {
    const { result } = renderHook(() => useSampleHook(1));
    act(() => {
      result.current.increment();
    });
    expect(result.current.count).toBe(2);
  });

  test("decrement結果確認", () => {
    const { result } = renderHook(() => useSampleHook(1));
    act(() => {
      result.current.decrement();
    });
    expect(result.current.count).toBe(0);
  });
});
