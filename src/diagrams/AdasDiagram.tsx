import { visibleSegment } from "../models/curve";
import { adasFrame, keynesianShape, type AdasResult } from "../models/adas";
import { ChartFrame, placeAxisTags, poly, ticks, type Scales } from "./frame";
import {
  axisTitleBoxes,
  chooseCandidate,
  pointAlong,
  strokeBoxes,
  tickBoxes,
  yTickBoxes,
  type Box,
  type Candidate,
} from "./labels";

const curveStroke = 1.45;
const ghostStroke = 1.1;

type PlacedLabel = { text: string; at: Candidate; ghost?: boolean };

function layoutAdasLabels(
  result: AdasResult,
  frame: { qMax: number; pMax: number },
  scales: Scales,
  ad: { q: number; p: number }[] | null,
  baseAd: { q: number; p: number }[] | null,
  sras: { q: number; p: number }[] | null,
  baseSras: { q: number; p: number }[] | null,
  keynesian: { q: number; p: number }[] | null,
  adMoved: boolean,
  srasMoved: boolean,
) {
  const axisY = scales.y(0);
  const bounds: Box = { x: scales.left + 2, y: scales.top + 4, w: scales.plotW - 4, h: scales.height - scales.top - 10 };
  const furniture: Box[] = [
    ...axisTitleBoxes(scales, "Real GDP", "Price level", 1),
    ...yTickBoxes(scales, ticks(frame.pMax), 1),
  ];

  const strokes: Box[] = [];
  const addCurveStrokes = (pts: { q: number; p: number }[] | null) => {
    if (!pts || pts.length < 2) return;
    strokes.push(...strokeBoxes(pts.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }))));
  };
  addCurveStrokes(ad);
  addCurveStrokes(baseAd);
  addCurveStrokes(sras);
  addCurveStrokes(baseSras);
  addCurveStrokes(keynesian);
  if (result.mode === "vertical") {
    strokes.push(...strokeBoxes([{ x: scales.x(result.yf), y: scales.y(0) }, { x: scales.x(result.yf), y: scales.y(frame.pMax) }]));
    if (result.yf !== result.baseYf) {
      strokes.push(...strokeBoxes([{ x: scales.x(result.baseYf), y: scales.y(0) }, { x: scales.x(result.baseYf), y: scales.y(frame.pMax) }]));
    }
  }
  strokes.push(...strokeBoxes([{ x: scales.x(0), y: scales.y(result.pl) }, { x: scales.x(result.y), y: scales.y(result.pl) }]));
  strokes.push(...strokeBoxes([{ x: scales.x(result.y), y: scales.y(0) }, { x: scales.x(result.y), y: scales.y(result.pl) }]));

  const tags =
    Math.abs(result.y - result.yf) > 1.5
      ? placeAxisTags(
          scales,
          [
            { q: result.y, label: "Y" },
            { q: result.yf, label: "Yf" },
          ],
          { blocked: furniture },
        )
      : [];

  const eqX = scales.x(result.y);
  const eqY = scales.y(result.pl);
  const occupied: Box[] = [
    ...furniture,
    ...tickBoxes(scales, ticks(frame.qMax), axisY + 18, 1),
    { x: eqX - 8, y: eqY - 8, w: 16, h: 16 },
    ...tags.map((tag) => tag.box),
  ];

  const labels: PlacedLabel[] = [];
  const place = (text: string, candidates: Candidate[], ghost = false) => {
    const { at } = chooseCandidate(text, candidates, occupied, ghost ? 12 : 15, bounds, strokes);
    labels.push({ text, at, ghost });
  };

  place("E", [
    { x: eqX + 9, y: eqY - 8, anchor: "start" },
    { x: eqX - 9, y: eqY - 8, anchor: "end" },
    { x: eqX + 9, y: eqY + 15, anchor: "start" },
    { x: eqX - 9, y: eqY + 15, anchor: "end" },
  ]);

  if (result.mode === "vertical") {
    const lx = scales.x(result.yf);
    const topY = scales.y(frame.pMax * 0.88);
    const midY = scales.y(frame.pMax * 0.72);
    place(result.yf === result.baseYf ? "LRAS" : "LRAS1", [
      { x: lx + 8, y: topY, anchor: "start" },
      { x: lx - 8, y: topY, anchor: "end" },
      { x: lx + 8, y: midY, anchor: "start" },
      { x: lx - 8, y: midY, anchor: "end" },
    ]);
    if (result.yf !== result.baseYf) {
      const bx = scales.x(result.baseYf);
      place(
        "LRAS",
        [
          { x: bx - 8, y: topY, anchor: "end" },
          { x: bx + 8, y: topY, anchor: "start" },
          { x: bx - 8, y: midY, anchor: "end" },
          { x: bx + 8, y: midY, anchor: "start" },
        ],
        true,
      );
    }
  } else {
    const ax = scales.x(result.y1 * 0.38);
    const ay = scales.y(result.plFlat);
    const topX = scales.x(result.yf);
    const topY = scales.y(frame.pMax * 0.88);
    place("AS", [
      { x: ax, y: ay - 10, anchor: "middle" },
      { x: ax, y: ay + 18, anchor: "middle" },
      { x: topX + 8, y: topY, anchor: "start" },
      { x: topX - 8, y: topY, anchor: "end" },
    ]);
  }

  if (sras) {
    const pts = sras.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const end = pts[pts.length - 1];
    const back = pointAlong(pts, 0.8);
    place(srasMoved ? "SRAS1" : "SRAS", [
      { x: end.x - 10, y: end.y - 10, anchor: "end" },
      { x: end.x - 10, y: end.y + 18, anchor: "end" },
      { x: back.x - 10, y: back.y - 10, anchor: "end" },
      { x: back.x + 10, y: back.y + 16, anchor: "start" },
    ]);
  }
  if (baseSras) {
    const pts = baseSras.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const end = pts[pts.length - 1];
    const back = pointAlong(pts, 0.78);
    place(
      "SRAS",
      [
        { x: end.x - 10, y: end.y + 16, anchor: "end" },
        { x: end.x - 10, y: end.y - 10, anchor: "end" },
        { x: back.x + 10, y: back.y + 16, anchor: "start" },
        { x: back.x - 10, y: back.y - 10, anchor: "end" },
      ],
      true,
    );
  }

  if (ad) {
    const pts = ad.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const end = pts[pts.length - 1];
    const start = pts[0];
    const upper = pointAlong(pts, 0.16);
    const lower = pointAlong(pts, 0.84);
    place(adMoved ? "AD1" : "AD", [
      { x: lower.x + 12, y: lower.y - 8, anchor: "start" },
      { x: end.x - 10, y: end.y - 12, anchor: "end" },
      { x: upper.x + 12, y: upper.y - 8, anchor: "start" },
      { x: start.x + 12, y: start.y + 16, anchor: "start" },
      { x: lower.x - 12, y: lower.y + 16, anchor: "end" },
    ]);
  }
  if (baseAd) {
    const pts = baseAd.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const upper = pointAlong(pts, 0.12);
    const lower = pointAlong(pts, 0.86);
    place(
      "AD",
      [
        { x: upper.x + 10, y: upper.y - 8, anchor: "start" },
        { x: upper.x - 10, y: upper.y + 14, anchor: "end" },
        { x: lower.x - 10, y: lower.y + 14, anchor: "end" },
        { x: lower.x + 10, y: lower.y - 8, anchor: "start" },
      ],
      true,
    );
  }

  return { labels, tags };
}

export function AdasDiagram({ result, aria }: { result: AdasResult; aria: string }) {
  const frame = adasFrame(result);
  const adMoved = result.ad.kind === "linear" && result.baseAd.kind === "linear" && Math.abs(result.ad.intercept - result.baseAd.intercept) > 0.05;
  const srasMoved =
    result.sras?.kind === "linear" &&
    result.baseSras?.kind === "linear" &&
    Math.abs(result.sras.intercept - result.baseSras.intercept) > 0.05;

  return (
    <ChartFrame qMax={frame.qMax} pMax={frame.pMax} xLabel="Real GDP" yLabel="Price level" aria={aria}>
      {(scales, _marker, clipId) => {
        const ad = result.ad.kind === "linear" ? visibleSegment(result.ad, frame.qMax, frame.pMax) : null;
        const baseAd = adMoved && result.baseAd.kind === "linear" ? visibleSegment(result.baseAd, frame.qMax, frame.pMax) : null;
        const sras = result.sras?.kind === "linear" ? visibleSegment(result.sras, frame.qMax, frame.pMax) : null;
        const baseSras = srasMoved && result.baseSras?.kind === "linear" ? visibleSegment(result.baseSras, frame.qMax, frame.pMax) : null;
        const keynesian =
          result.mode === "keynesian" ? keynesianShape(result.y1, result.yf, result.plFlat, result.plTop, frame.pMax) : null;
        const { labels, tags } = layoutAdasLabels(result, frame, scales, ad, baseAd, sras, baseSras, keynesian, adMoved, srasMoved);
        return (
          <>
            <g clipPath={`url(#${clipId})`}>
              {baseAd ? <path d={poly(scales, baseAd)} fill="none" stroke="#b7b1a6" strokeWidth={ghostStroke} strokeDasharray="6 4" /> : null}
              {baseSras ? <path d={poly(scales, baseSras)} fill="none" stroke="#b7b1a6" strokeWidth={ghostStroke} strokeDasharray="6 4" /> : null}
              {result.mode === "vertical" && result.yf !== result.baseYf ? (
                <line x1={scales.x(result.baseYf)} x2={scales.x(result.baseYf)} y1={scales.y(0)} y2={scales.y(frame.pMax)} stroke="#b7b1a6" strokeDasharray="6 4" />
              ) : null}
              {result.mode === "vertical" ? (
                <line x1={scales.x(result.yf)} x2={scales.x(result.yf)} y1={scales.y(0)} y2={scales.y(frame.pMax)} stroke="#1c1915" strokeWidth={curveStroke} />
              ) : null}
              {keynesian ? <path d={poly(scales, keynesian)} fill="none" stroke="#1c1915" strokeWidth={curveStroke} /> : null}
              {sras ? <path d={poly(scales, sras)} fill="none" stroke="#1c1915" strokeWidth={curveStroke} /> : null}
              {ad ? <path d={poly(scales, ad)} fill="none" stroke="#1c1915" strokeWidth={curveStroke} /> : null}
              <line x1={scales.x(0)} y1={scales.y(result.pl)} x2={scales.x(result.y)} y2={scales.y(result.pl)} stroke="#1c1915" strokeDasharray="4 4" />
              <line x1={scales.x(result.y)} y1={scales.y(0)} x2={scales.x(result.y)} y2={scales.y(result.pl)} stroke="#1c1915" strokeDasharray="4 4" />
            </g>
            <circle cx={scales.x(result.y)} cy={scales.y(result.pl)} r="4.2" fill="#1c1915" />
            {labels.map((label, index) => (
              <text
                key={`l${index}`}
                x={label.at.x}
                y={label.at.y}
                textAnchor={label.at.anchor}
                className={label.ghost ? "curve-label ghost" : "curve-label"}
              >
                {label.text}
              </text>
            ))}
            {tags.map((tag) => (
              <g key={tag.label}>
                <rect x={tag.box.x - 2} y={tag.box.y - 1} width={tag.box.w + 4} height={tag.box.h + 2} rx="2" fill="#fff" />
                <text x={tag.x} y={tag.y} textAnchor="middle" className="curve-label">
                  {tag.label}
                </text>
              </g>
            ))}
          </>
        );
      }}
    </ChartFrame>
  );
}
