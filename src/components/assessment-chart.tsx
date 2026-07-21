"use client";

import { useState } from "react";
import type { SubjectKey } from "@/domain/types";

type AssessmentPoint = { id: string; title: string; date: string; score: number; subjectKey: SubjectKey; paper?: number; topicIds?: string[] };

const colours: Record<SubjectKey, string> = { biology: "#1f7a5a", chemistry: "#b36a17", physics: "#28618f" };
const formatDate = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function AssessmentChart({ items, subject }: { items: AssessmentPoint[]; subject: SubjectKey }) {
  const [active, setActive] = useState<string | null>(null);
  const points = [...items].filter((item) => item.subjectKey === subject).sort((a, b) => a.date.localeCompare(b.date));
  if (!points.length) return <p className="text-sm text-[#657078]">No recorded assessment evidence is available for this subject.</p>;

  const width = 720;
  const height = 290;
  const left = 68;
  const right = 20;
  const top = 22;
  const bottom = 62;
  const x = (index: number) => left + index * ((width - left - right) / Math.max(points.length - 1, 1));
  const y = (score: number) => top + (100 - score) * ((height - top - bottom) / 100);
  const path = points.map((point, index) => `${x(index)},${y(point.score)}`).join(" ");
  const selected = points.find((point) => point.id === active);

  return <figure>
    <svg viewBox={`0 0 ${width} ${height}`} className="h-auto w-full rounded-xl bg-[#f7f9f7]" role="img" aria-label={`${subject} recorded assessment scores over time`}>
      <text x="18" y={height / 2} transform={`rotate(-90 18 ${height / 2})`} fill="var(--chart-label)" fontSize="12" fontWeight="600">Assessment score (%)</text>
      {[0, 25, 50, 75, 100].map((tick) => <g key={tick}>
        <line x1={left} x2={width - right} y1={y(tick)} y2={y(tick)} stroke="var(--chart-grid)" strokeDasharray={tick === 0 ? "0" : "3 4"} />
        <text x={left - 10} y={y(tick) + 4} textAnchor="end" fill="var(--chart-label)" fontSize="11">{tick}%</text>
      </g>)}
      <line x1={left} x2={left} y1={top} y2={height - bottom} stroke="var(--chart-axis)" strokeWidth="1.5" />
      <line x1={left} x2={width - right} y1={height - bottom} y2={height - bottom} stroke="var(--chart-axis)" strokeWidth="1.5" />
      <polyline points={path} fill="none" stroke={colours[subject]} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((point, index) => <circle key={point.id} cx={x(index)} cy={y(point.score)} r="7" fill={colours[subject]} stroke="var(--chart-surface)" strokeWidth="3" tabIndex={0} role="button" aria-label={`${point.title}, ${formatDate(point.date)}, ${point.score}%`} onMouseEnter={() => setActive(point.id)} onFocus={() => setActive(point.id)} onClick={() => setActive(point.id)} />)}
      {points.map((point, index) => <text key={`${point.id}-date`} x={x(index)} y={height - 38} textAnchor="middle" fill="var(--chart-label)" fontSize="10">{index % Math.ceil(points.length / 6) === 0 || index === points.length - 1 ? formatDate(point.date) : ""}</text>)}
      <text x={(left + width - right) / 2} y={height - 10} textAnchor="middle" fill="var(--chart-label)" fontSize="12" fontWeight="600">Assessment date</text>
    </svg>
    {selected && <div className="mt-3 rounded-xl border border-[#dfe4df] bg-white p-3 text-sm" role="status"><strong>{selected.title}</strong><p className="mt-1">{formatDate(selected.date)} · {selected.score}%{selected.paper ? ` · Paper ${selected.paper}` : ""}</p>{selected.topicIds?.length ? <p className="mt-1 text-[#657078]">Linked topic evidence: {selected.topicIds.join(", ")}</p> : null}</div>}
    <figcaption className="mt-3 text-xs leading-5 text-[#657078]">This chart shows recorded assessment scores over time. Different tests may cover different topics, so use the trend as context rather than a predicted grade.</figcaption>
  </figure>;
}
