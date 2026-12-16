import { describe, expect, it } from "vitest";
import { makeScales } from "../diagrams/frame";
import { chooseCandidate, intersects, layoutAxisTags, placeCallouts, textBox, type Box } from "../diagrams/labels";

describe("diagram label collision avoidance", () => {
  it("avoids hard label collisions even when a soft curve stroke is nearby", () => {
    const bounds: Box = { x: 0, y: 0, w: 700, h: 460 };
    const existingLabel = textBox(200, 200, "E", "start", 15);
    const hardOccupied: Box[] = [existingLabel];
    const softStrokes: Box[] = [
      { x: 200, y: 220, w: 4, h: 4 },
      { x: 208, y: 220, w: 4, h: 4 },
    ];

    const choice = chooseCandidate(
      "E1",
      [
        { x: 200, y: 200, anchor: "start" },
        { x: 200, y: 226, anchor: "start" },
      ],
      hardOccupied,
      15,
      bounds,
      softStrokes,
    );

    expect(choice.at.y).toBe(226);
    expect(choice.hardHits).toBe(0);
    expect(intersects(choice.box, existingLabel, 0)).toBe(false);
  });

  it("moves axis quantity tags off colliding x-axis tick numbers", () => {
    const scales = makeScales(100, 20);
    const xTicks = [0, 20, 40, 60, 80, 100];
    const tags = layoutAxisTags(
      scales,
      [
        { q: 40, label: "Q" },
        { q: 42, label: "Q1" },
      ],
      xTicks,
    );

    expect(tags).toHaveLength(2);
    // Q sits at tick 40 (axisY + 18), so habitual below-axis slot collides and pushes it above the axis.
    expect(tags[0].y).toBeLessThan(scales.y(0));
    expect(intersects(tags[0].box, tags[1].box, 0)).toBe(false);
  });

  it("places multiple callout phrases without overlapping or overflowing the lane", () => {
    const lane = { y: 400, left: 70, right: 660 };
    const occupied: Box[] = [];
    const placed = placeCallouts(
      [
        { text: "increase in D", x: 260, y: 200 },
        { text: "extension of S", x: 265, y: 210 },
        { text: "excess demand", x: 262, y: 220 },
      ],
      occupied,
      12,
      lane,
    );

    expect(placed).toHaveLength(3);
    for (let i = 0; i < placed.length; i += 1) {
      expect(placed[i].box.x).toBeGreaterThanOrEqual(lane.left);
      expect(placed[i].box.x + placed[i].box.w).toBeLessThanOrEqual(lane.right);
      for (let j = i + 1; j < placed.length; j += 1) {
        expect(intersects(placed[i].box, placed[j].box, 0)).toBe(false);
      }
    }
  });
});
