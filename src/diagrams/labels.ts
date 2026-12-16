import type { Scales } from "./frame";
import { num } from "../lib/format";

export type Box = { x: number; y: number; w: number; h: number };
export type Anchor = "start" | "middle" | "end";
export type Candidate = { x: number; y: number; anchor: Anchor };

export function intersects(a: Box, b: Box, pad = 3): boolean {
  return a.x - pad < b.x + b.w && a.x + a.w + pad > b.x && a.y - pad < b.y + b.h && a.y + a.h + pad > b.y;
}

function estimateTextWidth(text: string, font: number): number {
  let units = 0;
  for (const ch of text) {
    if ("MWmw%∞".includes(ch)) units += 0.88;
    else if ("ilI1., ′|".includes(ch)) units += 0.36;
    else if (/[A-Z0-9+=−-]/.test(ch)) units += 0.66;
    else units += 0.56;
  }
  return Math.max(font * 0.9, units * font * 1.1);
}

/** Baseline y. Estimates proportional glyph bounds with modest breathing room. */
export function textBox(x: number, y: number, text: string, anchor: Anchor, font: number): Box {
  const w = estimateTextWidth(text, font);
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return { x: left, y: y - font * 0.95, w, h: font * 1.32 };
}

export function pointAlong(points: { x: number; y: number }[], t: number): { x: number; y: number } {
  if (points.length === 1) return points[0];
  const clamped = Math.min(1, Math.max(0, t));
  const scaled = clamped * (points.length - 1);
  const left = Math.floor(scaled);
  const right = Math.min(points.length - 1, left + 1);
  const mix = scaled - left;
  return {
    x: points[left].x + (points[right].x - points[left].x) * mix,
    y: points[left].y + (points[right].y - points[left].y) * mix,
  };
}

export function strokeBoxes(points: { x: number; y: number }[], thickness = 4): Box[] {
  const boxes: Box[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const steps = Math.max(1, Math.ceil(len / 8));
    for (let step = 0; step <= steps; step += 1) {
      const t = step / steps;
      const x = a.x + (b.x - a.x) * t;
      const y = a.y + (b.y - a.y) * t;
      boxes.push({ x: x - thickness / 2, y: y - thickness / 2, w: thickness, h: thickness });
    }
  }
  return boxes;
}

export type CandidateChoice = {
  at: Candidate;
  box: Box;
  hardHits: number;
  softHits: number;
  overflow: number;
  score: number;
};

/** Evaluate candidates without mutating occupied lists. Hard hits (labels/ticks/markers) outrank curve strokes. */
export function evaluateCandidates(
  text: string,
  candidates: Candidate[],
  occupied: Box[],
  font: number,
  bounds: Box,
  softOccupied: Box[] = [],
): CandidateChoice {
  const options = candidates.slice(0, 6);
  let best = options[0];
  let bestBox = textBox(best.x, best.y, text, best.anchor, font);
  let bestHard = Number.POSITIVE_INFINITY;
  let bestSoft = Number.POSITIVE_INFINITY;
  let bestOverflow = Number.POSITIVE_INFINITY;
  let bestScore = Number.POSITIVE_INFINITY;
  for (const at of options) {
    const box = textBox(at.x, at.y, text, at.anchor, font);
    const overflow =
      Math.max(0, bounds.x - box.x) +
      Math.max(0, bounds.y - box.y) +
      Math.max(0, box.x + box.w - bounds.x - bounds.w) +
      Math.max(0, box.y + box.h - bounds.y - bounds.h);
    const hardHits = occupied.reduce((count, item) => count + (intersects(box, item, 3) ? 1 : 0), 0);
    const softHits = softOccupied.reduce((count, item) => count + (intersects(box, item, 2) ? 1 : 0), 0);
    const score = overflow * 40 + hardHits * 24 + softHits;
    if (score < bestScore) {
      best = at;
      bestBox = box;
      bestHard = hardHits;
      bestSoft = softHits;
      bestOverflow = overflow;
      bestScore = score;
    }
    if (score === 0) break;
  }
  return { at: best, box: bestBox, hardHits: bestHard, softHits: bestSoft, overflow: bestOverflow, score: bestScore };
}

/** First clear candidate wins, so the habitual side stays until it actually collides. */
export function chooseCandidate(
  text: string,
  candidates: Candidate[],
  occupied: Box[],
  font: number,
  bounds: Box,
  softOccupied: Box[] = [],
): CandidateChoice {
  const result = evaluateCandidates(text, candidates, occupied, font, bounds, softOccupied);
  occupied.push(result.box);
  return result;
}

export function tickBoxes(scales: Scales, values: number[], y: number, unit: number): Box[] {
  const font = 12 * unit;
  return values.map((tick) => textBox(scales.x(tick), y, num(tick, tick >= 100 ? 0 : 1), "middle", font));
}

export function yTickBoxes(scales: Scales, values: number[], unit: number): Box[] {
  const font = 12 * unit;
  const x = scales.x(0) - 8;
  return values.map((tick) => textBox(x, scales.y(tick) + 4, num(tick, tick >= 100 ? 0 : 1), "end", font));
}

export function axisTitleBoxes(scales: Scales, xLabel: string, yLabel: string, unit: number): Box[] {
  const axisY = scales.y(0);
  const xFont = 14 * unit;
  const xBox = textBox(scales.left + scales.plotW - 2, axisY + 34, xLabel, "end", xFont);
  const yFont = 14 * unit;
  const yWidth = estimateTextWidth(yLabel, yFont);
  const mid = scales.top + scales.plotH / 2;
  return [xBox, { x: 4, y: mid - yWidth / 2, w: yFont * 1.6, h: yWidth }];
}

/** Below the axis first, then above, then a small horizontal step below/above. */
export function layoutAxisTags(
  scales: Scales,
  tags: { q: number; label: string }[],
  xTicks: number[],
  options?: { blocked?: Box[]; softBlocked?: Box[]; unit?: number },
): { x: number; y: number; label: string; box: Box }[] {
  const unit = options?.unit ?? 1;
  const font = 15 * unit;
  const axisY = scales.y(0);
  const occupied = [...tickBoxes(scales, xTicks, axisY + 18, unit), ...(options?.blocked ?? [])];
  const soft = options?.softBlocked ?? [];
  const bounds = { x: scales.left - 12, y: scales.top, w: scales.plotW + 24, h: scales.height - scales.top - 2 };
  const sorted = tags
    .filter((tag) => Number.isFinite(tag.q) && tag.q >= 0 && tag.q <= scales.qMax)
    .sort((a, b) => a.q - b.q);
  return sorted.map((tag) => {
    const x = scales.x(tag.q);
    const { at, box } = chooseCandidate(
      tag.label,
      [
        { x, y: axisY + 16, anchor: "middle" },
        { x, y: axisY - 8, anchor: "middle" },
        { x: x + 22, y: axisY + 16, anchor: "middle" },
        { x: x - 22, y: axisY + 16, anchor: "middle" },
        { x: x + 22, y: axisY - 8, anchor: "middle" },
        { x: x - 22, y: axisY - 8, anchor: "middle" },
      ],
      occupied,
      font,
      bounds,
      soft,
    );
    return { x: at.x, y: at.y, label: tag.label, box };
  });
}

export function placeCallouts(
  notes: { text: string; x: number; y: number }[],
  occupied: Box[],
  font: number,
  lane: { y: number; left: number; right: number },
  softOccupied: Box[] = [],
): { text: string; x: number; y: number; box: Box; targetX: number; targetY: number }[] {
  const placed: { text: string; x: number; y: number; box: Box; targetX: number; targetY: number }[] = [];
  const rows = [lane.y, lane.y - font * 1.85];
  for (const note of notes) {
    const sample = textBox(0, lane.y, note.text, "middle", font);
    const minX = lane.left + sample.w / 2 + 4;
    const maxX = Math.max(minX, lane.right - sample.w / 2 - 4);
    const baseX = Math.min(maxX, Math.max(minX, note.x));
    const step = Math.max(24, sample.w * 0.6 + 12);
    const shifts = [0, 1, -1, 2, -2, 3, -3, 4, -4];

    let bestX = baseX;
    let bestY = rows[0];
    let bestBox = textBox(baseX, rows[0], note.text, "middle", font);
    let bestScore = Number.POSITIVE_INFINITY;

    outer: for (let r = 0; r < rows.length; r += 1) {
      const rowY = rows[r];
      for (const shift of shifts) {
        const trialX = Math.min(maxX, Math.max(minX, baseX + shift * step));
        const box = textBox(trialX, rowY, note.text, "middle", font);
        const hardHits = occupied.reduce((count, item) => count + (intersects(box, item, 3) ? 1 : 0), 0);
        const softHits = softOccupied.reduce((count, item) => count + (intersects(box, item, 1) ? 1 : 0), 0);
        const distPenalty = Math.abs(trialX - baseX) * 0.005 + r * 6;
        const score = hardHits * 100 + softHits * 0.5 + distPenalty;
        if (score < bestScore) {
          bestX = trialX;
          bestY = rowY;
          bestBox = box;
          bestScore = score;
        }
        if (hardHits === 0 && softHits === 0 && r === 0) break outer;
      }
    }
    occupied.push(bestBox);
    placed.push({ text: note.text, x: bestX, y: bestY, box: bestBox, targetX: note.x, targetY: note.y });
  }
  return placed;
}

export function isCallout(text: string): boolean {
  return text.includes(" ") || text.length > 4;
}
