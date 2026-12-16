import { describe, expect, it } from "vitest";
import { modelChecks } from "../models/checks";

describe("economic model invariants", () => {
  it("passes every assertion in modelChecks()", () => {
    const errors = modelChecks();
    expect(errors, errors.join("\n")).toEqual([]);
  });
});
