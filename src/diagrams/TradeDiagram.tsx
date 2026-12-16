import { qtyAt, visibleSegment } from "../models/curve";
import type { TradeResult } from "../models/trade";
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

function tradeQuantities(result: TradeResult, freeQs: number, freeQd: number): { q: number; label: string }[] {
  const marks: { q: number; label: string }[] = [];
  const add = (q: number, label: string) => {
    if (!(q > 0.4) || marks.some((item) => Math.abs(item.q - q) < 0.7)) return;
    marks.push({ q, label });
  };
  add(result.qDemanded, "Qd");
  add(result.qSupplied, "Qs");
  add(freeQd, "Qd1");
  add(freeQs, "Qs1");
  return marks.sort((a, b) => a.q - b.q);
}

function layoutTradeLabels(
  result: TradeResult,
  scales: Scales,
  demand: { q: number; p: number }[] | null,
  supply: { q: number; p: number }[] | null,
  freeQs: number,
  freeQd: number,
  showDomestic: boolean,
  qMax: number,
  pMax: number,
) {
  const axisY = scales.y(0);
  const bounds: Box = { x: scales.left + 2, y: scales.top + 4, w: scales.plotW - 4, h: scales.height - scales.top - 10 };
  const furniture: Box[] = [
    ...axisTitleBoxes(scales, "Quantity", "Price", 1),
    ...yTickBoxes(scales, ticks(pMax), 1),
  ];

  const strokes: Box[] = [];
  if (demand) strokes.push(...strokeBoxes(demand.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }))));
  if (supply) strokes.push(...strokeBoxes(supply.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }))));
  strokes.push(...strokeBoxes([{ x: scales.x(0), y: scales.y(result.worldPrice) }, { x: scales.x(qMax), y: scales.y(result.worldPrice) }]));
  if (showDomestic) {
    strokes.push(...strokeBoxes([{ x: scales.x(0), y: scales.y(result.domesticPrice) }, { x: scales.x(qMax), y: scales.y(result.domesticPrice) }]));
  }
  const drops = [result.qSupplied, result.qDemanded, freeQs, freeQd].filter(
    (q, index, all) => q > 0.4 && all.findIndex((other) => Math.abs(other - q) < 0.7) === index,
  );
  for (const q of drops) {
    strokes.push(...strokeBoxes([{ x: scales.x(q), y: axisY }, { x: scales.x(q), y: scales.y(result.domesticPrice) }]));
  }

  const tags = placeAxisTags(scales, tradeQuantities(result, freeQs, freeQd), { blocked: furniture });
  const autarkyX = scales.x(40);
  const autarkyY = scales.y(10);
  const occupied: Box[] = [
    ...furniture,
    ...tickBoxes(scales, ticks(qMax), axisY + 18, 1),
    { x: autarkyX - 7, y: autarkyY - 7, w: 14, h: 14 },
    ...tags.map((tag) => tag.box),
  ];

  const labels: { text: string; at: Candidate; note?: boolean }[] = [];
  const place = (text: string, candidates: Candidate[], note = false) => {
    const { at } = chooseCandidate(text, candidates, occupied, note ? 12 : 15, bounds, strokes);
    labels.push({ text, at, note });
  };

  if (demand) {
    const pts = demand.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const end = pts[pts.length - 1];
    const back = pointAlong(pts, 0.84);
    place("D", [
      { x: end.x + 8, y: end.y - 10, anchor: "start" },
      { x: end.x - 10, y: end.y - 10, anchor: "end" },
      { x: back.x + 10, y: back.y - 10, anchor: "start" },
      { x: back.x - 10, y: back.y + 14, anchor: "end" },
    ]);
  }
  if (supply) {
    const pts = supply.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const end = pts[pts.length - 1];
    const back = pointAlong(pts, 0.84);
    place("S", [
      { x: end.x - 10, y: end.y - 10, anchor: "end" },
      { x: end.x + 8, y: end.y + 14, anchor: "start" },
      { x: back.x - 10, y: back.y - 10, anchor: "end" },
      { x: back.x + 10, y: back.y + 14, anchor: "start" },
    ]);
  }

  const pwY = scales.y(result.worldPrice);
  place(
    "Pw",
    [
      { x: scales.x(qMax) - 8, y: pwY - 7, anchor: "end" },
      { x: scales.x(qMax) - 8, y: pwY + 15, anchor: "end" },
      { x: scales.x(0) + 10, y: pwY - 7, anchor: "start" },
      { x: scales.x(0) + 10, y: pwY + 15, anchor: "start" },
    ],
    true,
  );
  if (showDomestic) {
    const pdY = scales.y(result.domesticPrice);
    place(
      "Pd",
      [
        { x: scales.x(0) + 10, y: pdY - 7, anchor: "start" },
        { x: scales.x(0) + 10, y: pdY + 15, anchor: "start" },
        { x: scales.x(qMax) - 8, y: pdY - 7, anchor: "end" },
        { x: scales.x(qMax) - 8, y: pdY + 15, anchor: "end" },
      ],
      true,
    );
  }
  place(
    "autarky",
    [
      { x: autarkyX, y: autarkyY - 26, anchor: "middle" },
      { x: autarkyX, y: autarkyY + 26, anchor: "middle" },
      { x: autarkyX + 14, y: autarkyY - 10, anchor: "start" },
      { x: autarkyX - 14, y: autarkyY - 10, anchor: "end" },
    ],
    true,
  );

  return { tags, labels, drops };
}

export function TradeDiagram({ result, aria }: { result: TradeResult; aria: string }) {
  const qMax = 100;
  const pMax = 24;
  const demand = visibleSegment(result.demand, qMax, pMax);
  const supply = visibleSegment(result.supply, qMax, pMax);
  const freeQd = Math.max(0, qtyAt(result.demand, result.worldPrice));
  const freeQs = Math.max(0, qtyAt(result.supply, result.worldPrice));
  const showDomestic = Math.abs(result.domesticPrice - result.worldPrice) > 0.05;

  return (
    <ChartFrame qMax={qMax} pMax={pMax} xLabel="Quantity" yLabel="Price" aria={aria}>
      {(scales, _marker, clipId) => {
        const { tags, labels, drops } = layoutTradeLabels(result, scales, demand, supply, freeQs, freeQd, showDomestic, qMax, pMax);
        return (
          <>
            <g clipPath={`url(#${clipId})`}>
              {result.note !== "wrong-instrument" && result.imports > 0 ? (
                <rect
                  x={scales.x(result.qSupplied)}
                  y={scales.y(result.domesticPrice)}
                  width={Math.max(0, scales.x(result.qDemanded) - scales.x(result.qSupplied))}
                  height={Math.max(0, scales.y(result.worldPrice) - scales.y(result.domesticPrice))}
                  fill="rgba(28, 25, 21, 0.12)"
                />
              ) : null}
              {showDomestic && result.qSupplied > freeQs + 0.4 ? (
                <path
                  d={`${poly(scales, [
                    { q: freeQs, p: result.worldPrice },
                    { q: result.qSupplied, p: result.domesticPrice },
                    { q: result.qSupplied, p: result.worldPrice },
                  ])} Z`}
                  fill="rgba(148, 52, 42, 0.35)"
                />
              ) : null}
              {showDomestic && freeQd > result.qDemanded + 0.4 ? (
                <path
                  d={`${poly(scales, [
                    { q: result.qDemanded, p: result.domesticPrice },
                    { q: result.qDemanded, p: result.worldPrice },
                    { q: freeQd, p: result.worldPrice },
                  ])} Z`}
                  fill="rgba(148, 52, 42, 0.35)"
                />
              ) : null}
              {result.exports > 0 && showDomestic ? (
                <rect
                  x={scales.x(result.qDemanded)}
                  y={scales.y(result.domesticPrice)}
                  width={Math.max(0, scales.x(result.qSupplied) - scales.x(result.qDemanded))}
                  height={Math.max(0, scales.y(result.worldPrice) - scales.y(result.domesticPrice))}
                  fill="rgba(28, 25, 21, 0.12)"
                />
              ) : null}
              {demand ? <path d={poly(scales, demand)} fill="none" stroke="#1c1915" strokeWidth="1.45" /> : null}
              {supply ? <path d={poly(scales, supply)} fill="none" stroke="#1c1915" strokeWidth="1.45" /> : null}
              <line x1={scales.x(0)} x2={scales.x(qMax)} y1={scales.y(result.worldPrice)} y2={scales.y(result.worldPrice)} stroke="#1c1915" strokeDasharray="5 4" />
              {showDomestic ? (
                <line x1={scales.x(0)} x2={scales.x(qMax)} y1={scales.y(result.domesticPrice)} y2={scales.y(result.domesticPrice)} stroke="#1c1915" strokeWidth="1.6" />
              ) : null}
              {drops.map((q) => (
                <line
                  key={q}
                  x1={scales.x(q)}
                  x2={scales.x(q)}
                  y1={scales.y(0)}
                  y2={scales.y(result.domesticPrice)}
                  stroke="#1c1915"
                  strokeDasharray="3 3"
                />
              ))}
            </g>
            <circle cx={scales.x(40)} cy={scales.y(10)} r="3.5" fill="#fff" stroke="#1c1915" />
            {tags.map((tag) => (
              <g key={tag.label}>
                <rect x={tag.box.x - 2} y={tag.box.y - 1} width={tag.box.w + 4} height={tag.box.h + 2} rx="2" fill="#fff" />
                <text x={tag.x} y={tag.y} textAnchor="middle" className="curve-label">
                  {tag.label}
                </text>
              </g>
            ))}
            {labels.map((label, index) => (
              <text
                key={`t${index}`}
                x={label.at.x}
                y={label.at.y}
                textAnchor={label.at.anchor}
                className={label.note ? "note-label" : "curve-label"}
              >
                {label.text}
              </text>
            ))}
          </>
        );
      }}
    </ChartFrame>
  );
}
