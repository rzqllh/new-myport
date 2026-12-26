"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ArrowSquareOut, BookOpen, Browser, Calendar, Check, Circle, Database, FileText, Funnel, Gear, GitBranch, HardDrives, MagnifyingGlass, ShieldCheck, TerminalWindow, User, Wallet } from "@phosphor-icons/react";
import type { Locale } from "@/types/content";
import type { ProjectFlow, ProjectFlowEdgeKind, ProjectFlowNode, ProjectFlowStatus } from "../lib/project-flow-types";
import { projectFlowArrow, type FlowArrow, type FlowBox, type FlowPosition } from "../lib/project-flow-layout";
import styles from "./project-flow-diagram.module.css";

const words = {
  en: {
    journey: "User journey", system: "Source architecture", workflow: "Workflow", research: "Research process",
    implemented: "In source", preview: "Preview", planned: "Planned",
    primary: "Sequence", data: "Data flow", control: "Control flow", fallback: "Fallback",
    connections: "Read connections", next: "Connects to", status: "Status", flow: "Flow key",
    zoom: "Zoom diagram", fit: "Fit diagram", hint: "Zoom to inspect nodes, or read connections below", board: "Scrollable project diagram", nodes: "Components and steps",
  },
  id: {
    journey: "Alur pengguna", system: "Arsitektur kode", workflow: "Alur kerja", research: "Proses riset",
    implemented: "Ada di kode", preview: "Pratinjau", planned: "Rencana",
    primary: "Urutan", data: "Aliran data", control: "Aliran kontrol", fallback: "Cadangan",
    connections: "Baca hubungan", next: "Terhubung ke", status: "Status", flow: "Kunci alur",
    zoom: "Perbesar diagram", fit: "Sesuaikan diagram", hint: "Perbesar untuk melihat node, atau baca hubungan di bawah", board: "Diagram proyek yang dapat digeser", nodes: "Komponen dan langkah",
  },
} as const;
const colors: Record<ProjectFlowEdgeKind, string> = {
  primary: "var(--flow-primary)", data: "var(--flow-data)", control: "var(--flow-control)", fallback: "var(--flow-fallback)",
};
const dashed: Partial<Record<ProjectFlowEdgeKind, string>> = { fallback: "4 3" };
type Geometry = { width: number; height: number; arrows: readonly (FlowArrow & { index: number; kind: ProjectFlowEdgeKind; label?: string })[] };
const asBox = (rect: DOMRect, board: DOMRect, scale: number): FlowBox => ({
  left: (rect.left - board.left) / scale, right: (rect.right - board.left) / scale,
  top: (rect.top - board.top) / scale, bottom: (rect.bottom - board.top) / scale,
});

function NodeIcon({ node }: { node: ProjectFlowNode }) {
  const key = node.id;
  const Icon = /owner|policy|membership|guard|auth|lock|permission|verify|qa|check|validate/.test(key) ? ShieldCheck
    : /cache|redis|storage|download|offline|snapshot/.test(key) ? HardDrives
    : /db|store|index|firestore|rows|records|ledger|inventory|prisma|stock/.test(key) ? Database
    : /browse|discovery|search|scan|inspect|match|find|query/.test(key) ? MagnifyingGlass
    : /filter|criteria/.test(key) ? Funnel
    : /cash|qris|pay|expense|finance|receipt|totals/.test(key) ? Wallet
    : /reader|read|title|chapter|library|pages/.test(key) ? BookOpen
    : /session|history|progress|workflow|plan|schedule/.test(key) ? Calendar
    : /api|compiler|route|dispatch|install|terminal|runtime|command|transaction/.test(key) ? TerminalWindow
    : /branch|source|adapter|fallback|decision|scope|split|settle/.test(key) ? GitBranch
    : /local|preview|gallery|public|browser|workspace|form|detail|client|screen/.test(key) ? Browser
    : /user|task|role|prompt|creative/.test(key) ? User
    : /document|brief|delivery|deliverable|export|file|result|summary|draft|content|record|info/.test(key) ? FileText
    : Gear;
  return <Icon size={25} weight="regular" aria-hidden="true" className={styles.icon} />;
}

export function ProjectFlowDiagram({ flow, locale }: { flow: ProjectFlow; locale: Locale }) {
  const t = words[locale];
  const width = Math.max(700, Math.min(1040, Math.max(...flow.lanes.map(lane => lane.nodes.length)) * 225 + 65));
  const unique = useId().replaceAll(":", "");
  const viewport = useRef<HTMLDivElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const nodeElements = useRef(new Map<string, HTMLElement>());
  const laneElements = useRef(new Map<string, HTMLElement>());
  const [geometry, setGeometry] = useState<Geometry | null>(null);
  const [available, setAvailable] = useState(width);
  const [zoomed, setZoomed] = useState(false);
  const fit = Math.min(1, available / width);
  const scale = zoomed ? 1 : fit;
  const nodes = new Map(flow.lanes.flatMap(lane => lane.nodes.map(node => [node.id, node] as const)));
  const validEdges = flow.edges.filter(edge => nodes.has(edge.from) && nodes.has(edge.to) && edge.from !== edge.to);
  const statusTypes = Array.from(new Set(flow.lanes.flatMap(lane => lane.nodes.flatMap(node => node.status ? [node.status] : []))));
  const edgeTypes = Array.from(new Set(validEdges.map(edge => edge.kind ?? "primary")));

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      if (!board.current || !viewport.current) return;
      const rect = board.current.getBoundingClientRect();
      const width = board.current.offsetWidth, height = board.current.offsetHeight;
      const ratio = rect.width / width;
      if (!width || !height || !ratio) return;
      setAvailable(viewport.current.clientWidth);
      const laneBounds = flow.lanes.map(lane => laneElements.current.get(lane.id)).map(element => element ? asBox(element.getBoundingClientRect(), rect, ratio) : null);
      if (laneBounds.some(lane => !lane)) return;
      const positions = new Map<string, FlowPosition>();
      flow.lanes.forEach((lane, laneIndex) => lane.nodes.forEach((node, nodeIndex) => {
        const element = nodeElements.current.get(node.id);
        if (element) positions.set(node.id, { ...asBox(element.getBoundingClientRect(), rect, ratio), laneIndex, nodeIndex });
      }));
      const boxes = laneBounds as FlowBox[];
      const connected = new Map<string, number[]>();
      flow.edges.forEach((edge, index) => {
        if (!positions.has(edge.from) || !positions.has(edge.to) || edge.from === edge.to) return;
        for (const nodeId of [edge.from, edge.to]) connected.set(nodeId, [...(connected.get(nodeId) ?? []), index]);
      });
      const anchor = (nodeId: string, index: number) => {
        const indices = connected.get(nodeId) ?? [index];
        return (indices.indexOf(index) - (indices.length - 1) / 2) * 13;
      };
      const channels = new Map<string, number[]>();
      flow.edges.forEach((edge, index) => {
        const from = positions.get(edge.from), to = positions.get(edge.to);
        if (!from || !to || from.laneIndex === to.laneIndex) return;
        const key = [Math.min(from.laneIndex, to.laneIndex), Math.max(from.laneIndex, to.laneIndex)].join(":");
        channels.set(key, [...(channels.get(key) ?? []), index]);
      });
      const arrows = flow.edges.flatMap((edge, index) => {
        const from = positions.get(edge.from), to = positions.get(edge.to);
        if (!from || !to || edge.from === edge.to) return [];
        const key = [Math.min(from.laneIndex, to.laneIndex), Math.max(from.laneIndex, to.laneIndex)].join(":");
        const indices = channels.get(key) ?? [index];
        const channel = (indices.indexOf(index) - (indices.length - 1) / 2) * 5;
        const anchors = { from: anchor(edge.from, index), to: anchor(edge.to, index), channel };
        return [{ ...projectFlowArrow(edge, from, to, boxes, width, anchors), index, kind: edge.kind ?? "primary", label: edge.label }];
      });
      const placed: { x: number; y: number; half: number }[] = [];
      for (const arrow of arrows) {
        if (!arrow.showLabel || !arrow.label) continue;
        const half = arrow.label.length * 3 + 5;
        const collides = (x: number, y: number) => placed.some(label => Math.abs(label.y - y) < 13 && Math.abs(label.x - x) < label.half + half);
        if (collides(arrow.labelX, arrow.labelY)) {
          const options = [arrow.labelY + 16, arrow.labelY - 15];
          const alternate = options.find(y => !collides(arrow.labelX, y));
          if (alternate !== undefined) arrow.labelY = alternate;
          else arrow.showLabel = false; // Full relation remains in the readable connection list.
        }
        if (arrow.showLabel) placed.push({ x: arrow.labelX, y: arrow.labelY, half });
      }
      const next = { width, height, arrows };
      setGeometry(previous => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    const observer = new ResizeObserver(schedule);
    if (board.current) observer.observe(board.current);
    if (viewport.current) observer.observe(viewport.current);
    nodeElements.current.forEach(element => observer.observe(element));
    laneElements.current.forEach(element => observer.observe(element));
    schedule();
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [flow]);

  const toggleZoom = () => {
    if (zoomed && viewport.current) viewport.current.scrollLeft = 0;
    setZoomed(value => !value);
  };

  return (
    <figure className={styles.diagram} data-project-flow data-kind={flow.kind} aria-labelledby={`${unique}-title`} aria-describedby={`${unique}-caption`}>
      <figcaption className={styles.header}>
        <div className={styles.titleBlock}>
          <span className={styles.eyebrow}>{t[flow.kind]}</span>
          <h2 id={`${unique}-title`}>{flow.title}</h2>
          <p id={`${unique}-caption`}>{flow.caption}</p>
        </div>
        {statusTypes.length ? (
          <ul className={styles.legend} aria-label={t.status}>
            {statusTypes.map(status => <li key={status}><Status status={status} text={t[status]} /></li>)}
          </ul>
        ) : null}
      </figcaption>
      {fit < .995 ? <div className={styles.toolbar}><span>{t.hint}</span><button type="button" aria-pressed={zoomed} aria-controls={`${unique}-board`} onClick={toggleZoom}><ArrowSquareOut size={17} aria-hidden="true" />{zoomed ? t.fit : t.zoom}</button></div> : null}
      <div ref={viewport} id={`${unique}-board`} className={styles.viewport} tabIndex={0} role="group" aria-label={t.board} data-zoomed={zoomed}>
        <div className={styles.canvas} style={{ width: width * scale, height: geometry ? geometry.height * scale : undefined }}>
          <div ref={board} className={styles.board} style={{ width, transform: `scale(${scale})` }}>
            {flow.lanes.map(lane => (
              <section key={lane.id} className={styles.lane} ref={element => { if (element) laneElements.current.set(lane.id, element); else laneElements.current.delete(lane.id); }} aria-label={lane.label}>
                <h3 className={styles.laneLabel}>{lane.label}</h3>
                <ol className={styles.nodes} style={{ "--node-count": lane.nodes.length } as CSSProperties}>
                  {lane.nodes.map(node => (
                    <li key={node.id} className={styles.node} ref={element => { if (element) nodeElements.current.set(node.id, element); else nodeElements.current.delete(node.id); }}>
                      <NodeIcon node={node} />
                      <div className={styles.nodeCopy}><span className={styles.nodeName}>{node.label}</span>{node.detail ? <p className={styles.nodeDetail}>{node.detail}</p> : null}</div>
                      {node.status ? <Status status={node.status} text={t[node.status]} compact /> : null}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
            {geometry ? (
              <svg className={styles.arrows} viewBox={`0 0 ${geometry.width} ${geometry.height}`} width={geometry.width} height={geometry.height} aria-hidden="true">
                <defs>
                  {edgeTypes.map(kind => (
                    <marker key={kind} id={`${unique}-arrow-${kind}`} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto"><path d="M0 0 10 5 0 10z" fill={colors[kind]} /></marker>
                  ))}
                </defs>
                {geometry.arrows.map(arrow => (
                  <g key={arrow.index}><path d={arrow.d} fill="none" stroke={colors[arrow.kind]} strokeWidth="1.6" strokeLinejoin="round" strokeDasharray={dashed[arrow.kind]} markerEnd={`url(#${unique}-arrow-${arrow.kind})`} />
                    {arrow.showLabel && arrow.label ? <text x={arrow.labelX} y={arrow.labelY} textAnchor="middle" className={styles.arrowLabel} style={{ fill: colors[arrow.kind] }}>{arrow.label}</text> : null}
                  </g>
                ))}
              </svg>
            ) : null}
          </div>
        </div>
      </div>
      {edgeTypes.length ? <div className={styles.key}><strong>{t.flow}</strong><ul className={styles.legend} aria-label={t.flow}>{edgeTypes.map(kind => <li key={kind}><span className={styles.keyLine} data-edge={kind} aria-hidden="true" />{t[kind]}</li>)}</ul></div> : null}
      {validEdges.length ? (
        <details className={styles.connections}>
          <summary>{t.connections}</summary>
          <div className={styles.readout}>
            <h3>{t.nodes}</h3>
            <ul>{Array.from(nodes.values()).map(node => <li key={node.id}><strong>{node.label}</strong>{node.detail ? ` · ${node.detail}` : ""}{node.status ? ` (${t[node.status]})` : ""}</li>)}</ul>
            <h3>{t.connections}</h3>
            <ul>{validEdges.map((edge, index) => (
              <li key={index}><strong>{nodes.get(edge.from)?.label}</strong> <span aria-hidden="true">→</span><span className="sr-only">{t.next}</span> <strong>{nodes.get(edge.to)?.label}</strong>{edge.label ? <span> · {edge.label}</span> : null}<span className={styles.relationKind}> ({t[edge.kind ?? "primary"]})</span></li>
            ))}</ul>
          </div>
        </details>
      ) : null}
    </figure>
  );
}

function Status({ status, text, compact = false }: { status: ProjectFlowStatus; text: string; compact?: boolean }) {
  return <span className={compact ? styles.statusDot : styles.status} data-status={status}><span className={styles.dot} aria-hidden="true">{status === "implemented" ? <Check size={8} weight="bold" /> : status === "planned" ? <Circle size={8} weight="bold" /> : null}</span><span className={compact ? "sr-only" : undefined}>{text}</span></span>;
}
