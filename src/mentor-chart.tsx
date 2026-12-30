import React, { useState } from 'react';
import { scaleLinear, line } from 'd3';
import { Range } from './controls';
const signed = (x: number) => (x == null ? '—' : (x > 0 ? '+' : '') + (x / 100).toFixed(2));

export function ClockChart({ rows }: any) {
  const [cursor, setCursor] = useState(0);
  const r = rows[Math.min(cursor, rows.length - 1)];
  const x = scaleLinear()
    .domain([rows[0].ply, rows.at(-1).ply])
    .range([40, 466]);
  const time = scaleLinear()
    .domain([0, Math.max(...rows.map((r: any) => r.left), r.base)])
    .range([74, 12]);
  const y = scaleLinear().domain([-500, 500]).range([175, 103]).clamp(true);
  const path = line<any>()
    .x((v) => x(v.ply))
    .y((v) => time(v.left));
  const evaluation = line<any>()
    .defined((v) => v.after != null)
    .x((v) => x(v.ply))
    .y((v) => y(v.after));
  function track(e: any) {
    const rect = e.currentTarget.getBoundingClientRect();
    const target = x.invert(((e.clientX - rect.x) * 480) / rect.width);
    const nearest = rows.reduce((a: any, b: any) =>
      Math.abs(b.ply - target) < Math.abs(a.ply - target) ? b : a,
    );
    setCursor(rows.indexOf(nearest));
  }
  return (
    <div className="mc-chart">
      <div className="mc-line">
        <strong>{r.move}</strong>
        <span>
          {r.spent.toFixed(1)}s spent · {r.left.toFixed(1)}s left
        </span>
        <strong>{signed(r.after)}</strong>
      </div>
      <svg
        viewBox="0 0 480 189"
        onClick={track}
        role="img"
        aria-label="Time remaining and evaluation after your moves. A table of values follows."
      >
        {[time(0), time(r.base), y(0), y(500), y(-500)].map((v, i) => (
          <line key={i} x1={40} x2={466} y1={v} y2={v} stroke="var(--border)" />
        ))}
        <g fill="var(--muted)" fontSize="13">
          <text x="2" y={time(r.base) + 5}>
            {Math.round(r.base / 60)}m
          </text>
          <text x="5" y="77">
            0
          </text>
          <text x="4" y={y(500) + 5}>
            +5
          </text>
          <text x="4" y={y(0) + 4}>
            0
          </text>
          <text x="4" y={y(-500) + 4}>
            −5
          </text>
        </g>
        <path d={path(rows) || ''} fill="none" stroke="var(--green)" strokeWidth="2.4" />
        <path d={evaluation(rows) || ''} fill="none" stroke="var(--gold)" strokeWidth="2.4" />
        <line x1={x(r.ply)} x2={x(r.ply)} y1="8" y2="179" stroke="var(--ink)" strokeDasharray="4 4" />
        {rows.map((p: any) => (
          <g key={p.ply}>
            <circle cx={x(p.ply)} cy={time(p.left)} r={r === p ? 5 : 2} fill="var(--green)" />
            {p.after != null && (
              <circle cx={x(p.ply)} cy={y(p.after)} r={r === p ? 5 : 2} fill="var(--gold)" />
            )}
          </g>
        ))}
      </svg>
      {rows.length > 1 && (
        <Range
          aria-label="Inspect timed move"
          min={0}
          max={rows.length - 1}
          value={cursor}
          onChange={(e) => setCursor(+e.target.value)}
        />
      )}
      <small>
        Top · remaining time. Bottom · your evaluation after each move, clipped at ±5 pawns. Only sampled
        moves are shown.
      </small>
    </div>
  );
}
