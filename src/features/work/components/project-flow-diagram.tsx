"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import type { Locale } from "@/types/content";
import type { ProjectFlow, ProjectFlowEdgeKind, ProjectFlowStatus } from "../lib/project-flow-types";
import { projectFlowArrow, type FlowArrow, type FlowBox, type FlowPosition } from "../lib/project-flow-layout";
import styles from "./project-flow-diagram.module.css";

const words = {
  en: {
    journey: "User journey", system: "System flow", workflow: "Workflow", research: "Research process",
    implemented: "In source", preview: "Preview", planned: "Planned",
    primary: "Sequence", data: "Data flow", control: "Control flow", fallback: "Fallback",
    connections: "Read connections", next: "Connects to", status: "Status", flow: "Flow key",
  },
  id: {
    journey: "Alur pengguna", system: "Alur sistem", workflow: "Alur kerja", research: "Proses riset",
    implemented: "Ada di kode", preview: "Pratinjau", planned: "Rencana",
    primary: "Urutan", data: "Aliran data", control: "Aliran kontrol", fallback: "Cadangan",
    connections: "Baca hubungan", next: "Terhubung ke", status: "Status", flow: "Kunci alur",
  },
} as const;
const colors: Record<ProjectFlowEdgeKind, string> = {
  primary: "var(--flow-primary)", data: "var(--flow-data)", control: "var(--flow-control)", fallback: "var(--flow-fallback)",
};
const dashed: Partial<Record<ProjectFlowEdgeKind, string>> = { control: "5 3", fallback: "2 4" };

type Geometry = { width: number; height: number; arrows: readonly (FlowArrow & { index: number; kind: ProjectFlowEdgeKind; label?: string })[] };
const asBox = (rect: DOMRect, board: DOMRect): FlowBox => ({ left: rect.left - board.left, right: rect.right - board.left, top: rect.top - board.top, bottom: rect.bottom - board.top });

export function ProjectFlowDiagram({ flow, locale }: { flow: ProjectFlow; locale: Locale }) {
  const t = words[locale];
  const unique = useId().replaceAll(":", "");
  const board = useRef<HTMLDivElement>(null);
  const nodeElements = useRef(new Map<string, HTMLElement>());
  const laneElements = useRef(new Map<string, HTMLElement>());
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const nodes = new Map(flow.lanes.flatMap(lane => lane.nodes.map(node => [node.id, node] as const)));
  const validEdges = flow.edges.filter(edge => nodes.has(edge.from) && nodes.has(edge.to) && edge.from !== edge.to);
  const statusTypes = Array.from(new Set(flow.lanes.flatMap(lane => lane.nodes.flatMap(node => node.status ? [node.status] : []))));
  const edgeTypes = Array.from(new Set(validEdges.map(edge => edge.kind ?? "primary")));

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      if (!board.current) return;
      const rect = board.current.getBoundingClientRect();
      if (rect.width < 720) { setGeometry(null); return; }
      const laneBounds = flow.lanes.map(lane => laneElements.current.get(lane.id)).map(element => element ? asBox(element.getBoundingClientRect(), rect) : null);
      if (laneBounds.some(lane => !lane)) return;
      const positions = new Map<string, FlowPosition>();
      flow.lanes.forEach((lane, laneIndex) => lane.nodes.forEach((node, nodeIndex) => {
        const element = nodeElements.current.get(node.id);
        if (element) positions.set(node.id, { ...asBox(element.getBoundingClientRect(), rect), laneIndex, nodeIndex });
      }));
      const boxes = laneBounds as FlowBox[];
      const connected = new Map<string, number[]>();
      flow.edges.forEach((edge, index) => {
        if (!positions.has(edge.from) || !positions.has(edge.to) || edge.from === edge.to) return;
        for (const nodeId of [edge.from, edge.to]) connected.set(nodeId, [...(connected.get(nodeId) ?? []), index]);
      });
      const anchor = (nodeId: string, index: number) => {
        const indices = connected.get(nodeId) ?? [index];
        return (indices.indexOf(index) - (indices.length - 1) / 2) * 11;
      };
      const arrows = flow.edges.flatMap((edge, index) => {
        const from = positions.get(edge.from), to = positions.get(edge.to);
        if (!from || !to || edge.from === edge.to) return [];
        const anchors = { from: anchor(edge.from, index), to: anchor(edge.to, index) };
        return [{ ...projectFlowArrow(edge, from, to, boxes, rect.width, anchors), index, kind: edge.kind ?? "primary", label: edge.label }];
      });
      const next = { width: rect.width, height: rect.height, arrows };
      setGeometry(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    if (board.current) observer.observe(board.current);
    nodeElements.current.forEach(element => observer.observe(element));
    laneElements.current.forEach(element => observer.observe(element));
    schedule();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [flow]);

  return (
    <figure className={styles.diagram} data-project-flow data-kind={flow.kind} aria-labelledby={`${unique}-title`} aria-describedby={`${unique}-caption`}>
      <figcaption className={styles.header}>
        <span className={styles.eyebrow}>{t[flow.kind]}</span>
        <h2 id={`${unique}-title`}>{flow.title}</h2>
        <p id={`${unique}-caption`}>{flow.caption}</p>
      </figcaption>
      {statusTypes.length || edgeTypes.length > 1 ? (
        <div className={styles.legends}>
          {statusTypes.length ? (
            <ul className={styles.legend} aria-label={t.status}>
              {statusTypes.map(status => <li key={status}><Status status={status} text={t[status]} /></li>)}
            </ul>
          ) : null}
          {edgeTypes.length > 1 ? (
            <ul className={styles.legend} aria-label={t.flow}>
              {edgeTypes.map(kind => <li key={kind}><span className={styles.keyLine} data-edge={kind} aria-hidden="true" />{t[kind]}</li>)}
            </ul>
          ) : null}
        </div>
      ) : null}
      <div ref={board} className={styles.board}>
        {flow.lanes.map(lane => (
          <section key={lane.id} className={styles.lane} ref={element => { if (element) laneElements.current.set(lane.id, element); else laneElements.current.delete(lane.id); }} aria-label={lane.label}>
            <h4 className={styles.laneLabel}>{lane.label}</h4>
            <ol className={styles.nodes} style={{ "--node-count": lane.nodes.length } as CSSProperties}>
              {lane.nodes.map(node => (
                <li key={node.id} className={styles.node} ref={element => { if (element) nodeElements.current.set(node.id, element); else nodeElements.current.delete(node.id); }}>
                  <div className={styles.nodeHeader}><span className={styles.nodeName}>{node.label}</span>{node.status ? <Status status={node.status} text={t[node.status]} /> : null}</div>
                  {node.detail ? <p className={styles.nodeDetail}>{node.detail}</p> : null}
                  {validEdges.some(edge => edge.from === node.id) ? (
                    <ul className={styles.mobileConnections} aria-label={t.next}>
                      {validEdges.filter(edge => edge.from === node.id).map((edge, index) => (
                        <li key={`${edge.to}-${index}`} data-edge={edge.kind ?? "primary"}>
                          <span aria-hidden="true">↳</span>
                          <span>{nodes.get(edge.to)?.label}{edge.label ? ` · ${edge.label}` : ""}{edgeTypes.length > 1 ? <span className={styles.relationKind}> ({t[edge.kind ?? "primary"]})</span> : null}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </li>
              ))}
            </ol>
          </section>
        ))}
        {geometry ? (
          <svg className={styles.arrows} viewBox={`0 0 ${geometry.width} ${geometry.height}`} width={geometry.width} height={geometry.height} aria-hidden="true">
            <defs>
              {edgeTypes.map(kind => (
                <marker key={kind} id={`${unique}-arrow-${kind}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill={colors[kind]} /></marker>
              ))}
            </defs>
            {geometry.arrows.map(arrow => (
              <g key={arrow.index}><path d={arrow.d} fill="none" stroke={colors[arrow.kind]} strokeWidth="1.75" strokeLinejoin="round" strokeDasharray={dashed[arrow.kind]} markerEnd={`url(#${unique}-arrow-${arrow.kind})`} />
                {arrow.showLabel && arrow.label ? <text x={arrow.labelX} y={arrow.labelY} textAnchor="middle" className={styles.arrowLabel} fill={colors[arrow.kind]}>{arrow.label}</text> : null}
              </g>
            ))}
          </svg>
        ) : null}
      </div>
      {validEdges.length ? (
        <details className={styles.connections}>
          <summary>{t.connections}</summary>
          <ul>
            {validEdges.map((edge, index) => (
              <li key={index}><strong>{nodes.get(edge.from)?.label}</strong> <span aria-hidden="true">→</span><span className="sr-only">{t.next}</span> <strong>{nodes.get(edge.to)?.label}</strong>{edge.label ? <span> · {edge.label}</span> : null}{edgeTypes.length > 1 ? <span className={styles.relationKind}> ({t[edge.kind ?? "primary"]})</span> : null}</li>
            ))}
          </ul>
        </details>
      ) : null}
    </figure>
  );
}

function Status({ status, text }: { status: ProjectFlowStatus; text: string }) {
  return <span className={styles.status} data-status={status}><span aria-hidden="true" />{text}</span>;
}
