import { ChartFrame, poly, ticks, type Scales } from "./frame";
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

export type PlotPoint = { q: number; p: number };

export type PlotSeries = {
  points: PlotPoint[];
  label?: string;
  /** 0–1, where along the series the label sits. Defaults to the end. */
  labelAt?: number;
  labelDy?: number;
  dashed?: boolean;
  width?: number;
};

type PlacedText = { text: string; at: Candidate; kind: "curve" | "ghost" | "note" };

function layoutPolylineLabels(
  scales: Scales,
  xLabel: string,
  yLabel: string,
  series: PlotSeries[],
  marker: (PlotPoint & { label: string }) | undefined,
  notes: (PlotPoint & { text: string })[],
  guides: boolean,
): PlacedText[] {
  const axisY = scales.y(0);
  const bounds: Box = { x: scales.left + 2, y: scales.top + 4, w: scales.plotW - 4, h: scales.height - scales.top - 10 };
  const occupied: Box[] = [
    ...axisTitleBoxes(scales, xLabel, yLabel, 1),
    ...tickBoxes(scales, ticks(scales.qMax), axisY + 18, 1),
    ...yTickBoxes(scales, ticks(scales.pMax), 1),
  ];
  const strokes: Box[] = [];
  for (const item of series) {
    if (item.points.length < 2) continue;
    strokes.push(...strokeBoxes(item.points.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }))));
  }
  if (marker) {
    const mx = scales.x(marker.q);
    const my = scales.y(marker.p);
    occupied.push({ x: mx - 8, y: my - 8, w: 16, h: 16 });
    if (guides) {
      strokes.push(...strokeBoxes([{ x: scales.x(0), y: my }, { x: mx, y: my }]));
      strokes.push(...strokeBoxes([{ x: mx, y: axisY }, { x: mx, y: my }]));
    }
  }

  const placed: PlacedText[] = [];
  const place = (text: string, candidates: Candidate[], kind: PlacedText["kind"]) => {
    const font = kind === "curve" ? 15 : 12;
    const { at } = chooseCandidate(text, candidates, occupied, font, bounds, strokes);
    placed.push({ text, at, kind });
  };

  if (marker) {
    const mx = scales.x(marker.q);
    const my = scales.y(marker.p);
    place(
      marker.label,
      [
        { x: mx + 10, y: my - 8, anchor: "start" },
        { x: mx + 10, y: my + 16, anchor: "start" },
        { x: mx - 10, y: my - 8, anchor: "end" },
        { x: mx - 10, y: my + 16, anchor: "end" },
      ],
      "curve",
    );
  }

  for (const item of series) {
    if (!item.label || item.points.length === 0) continue;
    const screenPts = item.points.map((pt) => ({ x: scales.x(pt.q), y: scales.y(pt.p) }));
    const t = Math.min(1, Math.max(0, item.labelAt ?? 1));
    const anchorPt = pointAlong(screenPts, t);
    const altT = t > 0.7 ? Math.max(0.18, t - 0.22) : Math.min(0.85, t + 0.22);
    const altPt = pointAlong(screenPts, altT);
    const dy = item.labelDy ?? -10;
    const nearRight = anchorPt.x > scales.left + scales.plotW * 0.84;
    const dx = nearRight ? -10 : 8;
    const align: Candidate["anchor"] = nearRight ? "end" : "start";
    const altAlign: Candidate["anchor"] = nearRight ? "start" : "end";
    place(
      item.label,
      [
        { x: anchorPt.x + dx, y: anchorPt.y + dy, anchor: align },
        { x: anchorPt.x + dx, y: anchorPt.y - dy + 6, anchor: align },
        { x: anchorPt.x - dx, y: anchorPt.y + dy, anchor: altAlign },
        { x: altPt.x + 10, y: altPt.y + dy, anchor: "start" },
        { x: altPt.x - 10, y: altPt.y - dy + 6, anchor: "end" },
        { x: altPt.x + 10, y: altPt.y - dy + 6, anchor: "start" },
      ],
      item.dashed ? "ghost" : "curve",
    );
  }

  for (const note of notes) {
    const nx = scales.x(note.q);
    const ny = scales.y(note.p);
    place(
      note.text,
      [
        { x: nx, y: ny, anchor: "start" },
        { x: nx + 8, y: ny - 14, anchor: "start" },
        { x: nx - 8, y: ny, anchor: "end" },
        { x: nx, y: ny + 18, anchor: "start" },
        { x: nx - 8, y: ny + 18, anchor: "end" },
      ],
      "note",
    );
  }

  return placed;
}

export function PolylineChart({
  qMax,
  pMax,
  xLabel,
  yLabel,
  aria,
  series,
  marker,
  rect,
  notes = [],
  guides = false,
}: {
  qMax: number;
  pMax: number;
  xLabel: string;
  yLabel: string;
  aria: string;
  series: PlotSeries[];
  marker?: PlotPoint & { label: string };
  rect?: PlotPoint;
  notes?: (PlotPoint & { text: string })[];
  guides?: boolean;
}) {
  return (
    <ChartFrame qMax={qMax} pMax={pMax} xLabel={xLabel} yLabel={yLabel} aria={aria}>
      {(scales, _markerId, clipId) => {
        const labels = layoutPolylineLabels(scales, xLabel, yLabel, series, marker, notes, guides);
        return (
          <>
            <g clipPath={`url(#${clipId})`}>
              {rect ? (
                <rect
                  x={scales.x(0)}
                  y={scales.y(rect.p)}
                  width={Math.max(0, scales.x(rect.q) - scales.x(0))}
                  height={Math.max(0, scales.y(0) - scales.y(rect.p))}
                  fill="rgba(30, 58, 95, 0.12)"
                />
              ) : null}
              {series.map((item, index) => (
                <path
                  key={index}
                  d={poly(scales, item.points)}
                  fill="none"
                  stroke={item.dashed ? "#b7b1a6" : "#1c1915"}
                  strokeWidth={item.width ?? (item.dashed ? 1.1 : 1.45)}
                  strokeDasharray={item.dashed ? "6 4" : undefined}
                />
              ))}
              {guides && marker ? (
                <>
                  <line x1={scales.x(0)} y1={scales.y(marker.p)} x2={scales.x(marker.q)} y2={scales.y(marker.p)} stroke="#1c1915" strokeDasharray="4 4" />
                  <line x1={scales.x(marker.q)} y1={scales.y(0)} x2={scales.x(marker.q)} y2={scales.y(marker.p)} stroke="#1c1915" strokeDasharray="4 4" />
                </>
              ) : null}
            </g>
            {marker ? <circle cx={scales.x(marker.q)} cy={scales.y(marker.p)} r="4.2" fill="#1c1915" /> : null}
            {labels.map((label, index) => (
              <text
                key={`p${index}`}
                x={label.at.x}
                y={label.at.y}
                textAnchor={label.at.anchor}
                className={label.kind === "ghost" ? "curve-label ghost" : label.kind === "note" ? "note-label" : "curve-label"}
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
