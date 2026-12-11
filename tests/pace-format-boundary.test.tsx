import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import PaceCalculator from "@/components/PaceCalculator";
import PaceChart from "@/components/PaceChart";
import { paceSecondsPerKm, paceSecondsPerKmToString } from "@/lib/distance";
import { I18nProvider } from "@/lib/i18n/Provider";
import { formatSegmentTime } from "@/lib/splits";
import { splitRoundedMinutesSeconds } from "@/lib/time";
import { formatPaceRange } from "@/lib/training-paces";

const TEN_K_4959_PACE = paceSecondsPerKm(10000, 49 * 60 + 59); // 299.9 秒/km

describe("splitRoundedMinutesSeconds (#18)", () => {
  it("10 km・49:59 のペース（299.9秒/km）は 5分0秒", () => {
    expect(TEN_K_4959_PACE).toBeCloseTo(299.9, 6);
    expect(splitRoundedMinutesSeconds(TEN_K_4959_PACE)).toEqual({ m: 5, s: 0 });
  });

  it("次の分のすぐ手前（299.5秒、359.9秒）は分へ繰り上がる", () => {
    expect(splitRoundedMinutesSeconds(299.5)).toEqual({ m: 5, s: 0 });
    expect(splitRoundedMinutesSeconds(359.9)).toEqual({ m: 6, s: 0 });
    expect(splitRoundedMinutesSeconds(299.49)).toEqual({ m: 4, s: 59 });
  });

  it("ちょうどの分はそのまま", () => {
    expect(splitRoundedMinutesSeconds(300)).toEqual({ m: 5, s: 0 });
    expect(splitRoundedMinutesSeconds(240)).toEqual({ m: 4, s: 0 });
  });

  it("59.5秒未満の端数は繰り上げない", () => {
    expect(splitRoundedMinutesSeconds(299.4)).toEqual({ m: 4, s: 59 });
    expect(splitRoundedMinutesSeconds(59.5)).toEqual({ m: 1, s: 0 });
  });

  it("1時間の境目でも秒は 60 にならない", () => {
    expect(splitRoundedMinutesSeconds(3599.5)).toEqual({ m: 60, s: 0 });
    expect(splitRoundedMinutesSeconds(3599.4)).toEqual({ m: 59, s: 59 });
  });
});

describe("paceSecondsPerKmToString (#18)", () => {
  it("10 km・49:59 は 5'00\"/km", () => {
    expect(paceSecondsPerKmToString(TEN_K_4959_PACE)).toBe(`5'00"/km`);
  });

  it("境目の値で :60 や分の落ちが出ない", () => {
    expect(paceSecondsPerKmToString(299.5)).toBe(`5'00"/km`);
    expect(paceSecondsPerKmToString(359.9)).toBe(`6'00"/km`);
    expect(paceSecondsPerKmToString(300)).toBe(`5'00"/km`);
    expect(paceSecondsPerKmToString(299.4)).toBe(`4'59"/km`);
    expect(paceSecondsPerKmToString(59.5)).toBe(`1'00"/km`);
  });
});

describe("formatPaceRange (#18)", () => {
  it("境目の値で :60 や分の落ちが出ない", () => {
    expect(formatPaceRange(TEN_K_4959_PACE, 359.9)).toBe(`5'00"–6'00"`);
    expect(formatPaceRange(299.5, 300)).toBe(`5'00"–5'00"`);
    expect(formatPaceRange(299.4, 59.5)).toBe(`4'59"–1'00"`);
  });
});

describe("formatSegmentTime (#18)", () => {
  it("境目の値で :60 や分の落ちが出ない", () => {
    expect(formatSegmentTime(TEN_K_4959_PACE)).toBe("5:00");
    expect(formatSegmentTime(299.5)).toBe("5:00");
    expect(formatSegmentTime(359.9)).toBe("6:00");
    expect(formatSegmentTime(300)).toBe("5:00");
    expect(formatSegmentTime(299.4)).toBe("4:59");
    expect(formatSegmentTime(3599.5)).toBe("60:00");
  });
});

describe("PaceCalculator /pace (#18)", () => {
  function paceTexts(time: string): string[] {
    render(
      <I18nProvider locale="ja">
        <PaceCalculator />
      </I18nProvider>,
    );
    fireEvent.click(screen.getAllByRole("button", { name: "10km" })[0]!);
    fireEvent.change(document.getElementById("pace-time")!, { target: { value: time } });
    return screen.getAllByText(/^\d+:\d\d(\/km)?$/).map((el) => el.textContent ?? "");
  }

  it("10 km・49:59 のペースは 5:00/km", () => {
    const texts = paceTexts("0:49:59");
    expect(texts).toContain("5:00/km");
    expect(texts).not.toContain("4:00/km");
  });

  it("10 km・49:54（299.4秒/km）は 4:59/km のまま", () => {
    expect(paceTexts("0:49:54")).toContain("4:59/km");
  });

  it("10 km・50:00 はちょうど 5:00/km", () => {
    expect(paceTexts("0:50:00")).toContain("5:00/km");
  });
});

describe("PaceChart (#18)", () => {
  it("境目のペースで '60 や分の落ちが出ない", () => {
    const { container } = render(
      <I18nProvider locale="ja">
        <PaceChart totalKm={10} avgPaceSec={TEN_K_4959_PACE} />
      </I18nProvider>,
    );
    const labels = [...container.querySelectorAll("text")].map((el) => el.textContent ?? "");
    expect(labels).toContain(`5'00"/km`);
    expect(labels.some((l) => /'60/.test(l))).toBe(false);
    expect(labels.some((l) => l.startsWith("4'00"))).toBe(false);
  });
});
