import { describe, expect, it } from "vitest";
import bundledLimits from "../slider-limits.json";
import { isSliderLimits, withLimits, type SliderLimits } from "../sliderLimits";
import type { Field } from "../labs/types";

describe("sliderLimits validation and application", () => {
  it("validates bundled slider-limits.json", () => {
    expect(isSliderLimits(bundledLimits)).toBe(true);
  });

  it("accepts valid nested slider bounds", () => {
    expect(isSliderLimits({})).toBe(true);
    expect(
      isSliderLimits({
        market: { demandShift: { min: -10, max: 10 }, ped: { min: 0.2, max: 4 } },
      }),
    ).toBe(true);
  });

  it("rejects malformed or inverted bounds", () => {
    expect(isSliderLimits(null)).toBe(false);
    expect(isSliderLimits([])).toBe(false);
    expect(isSliderLimits("invalid")).toBe(false);
    expect(isSliderLimits({ market: null })).toBe(false);
    expect(isSliderLimits({ market: [] })).toBe(false);
    expect(isSliderLimits({ market: { ped: { min: 4, max: 4 } } })).toBe(false);
    expect(isSliderLimits({ market: { ped: { min: 5, max: 1 } } })).toBe(false);
    expect(isSliderLimits({ market: { ped: { min: Number.NaN, max: 4 } } })).toBe(false);
    expect(isSliderLimits({ market: { ped: { min: 0, max: Number.POSITIVE_INFINITY } } })).toBe(false);
    expect(isSliderLimits({ market: { ped: { min: "0", max: 4 } } })).toBe(false);
  });

  it("applies matching overrides only to sliders for the target lab", () => {
    const fields: Field[] = [
      { kind: "slider", key: "floor", label: "Floor price", min: 4, max: 12, step: 0.5 },
      { kind: "slider", key: "ceiling", label: "Ceiling price", min: 8, max: 18, step: 0.5 },
      { kind: "toggle", key: "open", label: "Open economy" },
      { kind: "number", key: "p1", label: "P1", min: 0, max: 100, step: 1 },
    ];
    const limits: SliderLimits = {
      buffer: {
        floor: { min: 2, max: 25 },
        open: { min: 0, max: 1 },
        p1: { min: 10, max: 50 },
      },
    };

    const updated = withLimits("buffer", fields, limits);
    expect(updated[0]).toEqual({ kind: "slider", key: "floor", label: "Floor price", min: 2, max: 25, step: 0.5 });
    expect(updated[1]).toEqual(fields[1]);
    expect(updated[2]).toEqual(fields[2]);
    expect(updated[3]).toEqual(fields[3]);

    expect(withLimits("other-lab", fields, limits)).toBe(fields);
  });
});
