export type ProjectFlowKind = "journey" | "system" | "workflow" | "research";
export type ProjectFlowStatus = "implemented" | "preview" | "planned";
export type ProjectFlowEdgeKind = "primary" | "data" | "control" | "fallback";

export interface ProjectFlowNode {
  id: string;
  label: string;
  detail?: string;
  status?: ProjectFlowStatus;
}

export interface ProjectFlowLane {
  id: string;
  label: string;
  nodes: readonly ProjectFlowNode[];
}

export interface ProjectFlowEdge {
  from: string;
  to: string;
  label?: string;
  kind?: ProjectFlowEdgeKind;
}

export interface ProjectFlow {
  title: string;
  caption: string;
  kind: ProjectFlowKind;
  lanes: readonly ProjectFlowLane[];
  edges: readonly ProjectFlowEdge[];
}
