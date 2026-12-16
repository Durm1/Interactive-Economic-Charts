import { isValidElement } from "react";
import { describe, expect, it } from "vitest";
import { labById, labs, sections } from "../labs/registry";

describe("CIE 9708 AS lab registry", () => {
  it("registers all 16 labs with unique ids covered by sections", () => {
    const ids = labs.map((lab) => lab.id);
    expect(new Set(ids).size).toBe(labs.length);
    expect(labs.length).toBe(16);

    const sectionIds = sections.flatMap((section) => section.ids);
    expect(new Set(sectionIds)).toEqual(new Set(ids));

    for (const lab of labs) {
      expect(labById(lab.id)).toBe(lab);
    }
  });

  for (const lab of labs) {
    describe(`lab: ${lab.id} (${lab.title})`, () => {
      it("builds valid diagram and bilingual takeaways for initial state (shown & hidden)", () => {
        for (const hide of [false, true]) {
          const view = lab.build(lab.initial, hide);
          expect(isValidElement(view.diagram)).toBe(true);
          expect(view.english.trim().length).toBeGreaterThan(10);
          expect(view.chinese.trim().length).toBeGreaterThan(5);
          expect(view.english).not.toContain("NaN");
          expect(view.chinese).not.toContain("NaN");
          expect(Array.isArray(view.readouts)).toBe(true);
          for (const row of view.readouts) {
            expect(row.label.trim().length).toBeGreaterThan(0);
            expect(row.value).not.toContain("NaN");
            expect(row.value).not.toContain("undefined");
          }
        }
      });

      it("exposes valid interactive fields for initial state", () => {
        const fields = lab.fields(lab.initial);
        expect(fields.length).toBeGreaterThan(0);
        for (const field of fields) {
          if (field.kind === "slider" || field.kind === "number") {
            expect(field.min).toBeLessThan(field.max);
            expect(field.step).toBeGreaterThan(0);
          }
        }
      });

      it(`builds all ${lab.presets.length} presets without errors`, () => {
        expect(lab.presets.length).toBeGreaterThan(0);
        for (const preset of lab.presets) {
          const merged = { ...lab.initial, ...preset.values };
          for (const hide of [false, true]) {
            const view = lab.build(merged, hide);
            expect(isValidElement(view.diagram), `preset ${preset.id} (hide=${hide})`).toBe(true);
            expect(view.english, `preset ${preset.id}`).not.toContain("NaN");
            expect(view.chinese, `preset ${preset.id}`).not.toContain("NaN");
          }
          const fields = lab.fields(merged);
          expect(fields.length).toBeGreaterThan(0);
        }
      });
    });
  }
});
