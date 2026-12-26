import type { ProjectFlowEdge } from "./project-flow-types";

export interface FlowBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface FlowPosition extends FlowBox {
  laneIndex: number;
  nodeIndex: number;
}

export interface FlowArrow {
  d: string;
  labelX: number;
  labelY: number;
  showLabel: boolean;
}

const centerX = (box: FlowBox) => (box.left + box.right) / 2;
const centerY = (box: FlowBox) => (box.top + box.bottom) / 2;
const path = (...points: [number, number][]) => points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");

/** Orthogonal connectors route in gaps between lanes, not through intervening nodes. */
export function projectFlowArrow(
  edge: ProjectFlowEdge,
  from: FlowPosition,
  to: FlowPosition,
  lanes: readonly FlowBox[],
  boardWidth: number,
  anchors: { from?: number; to?: number; channel?: number } = {},
): FlowArrow {
  const firstLane = lanes[from.laneIndex];
  const lastLane = lanes[to.laneIndex];
  const offset = (value: number, extent: number) => Math.max(-Math.max(0, extent / 2 - 10), Math.min(Math.max(0, extent / 2 - 10), value));
  const fx = centerX(from) + offset(anchors.from ?? 0, from.right - from.left);
  const tx = centerX(to) + offset(anchors.to ?? 0, to.right - to.left);
  const shortLabel = Boolean(edge.label && edge.label.length <= 22);
  const channel = anchors.channel ?? 0;
  if (from.laneIndex === to.laneIndex) {
    if (Math.abs(from.nodeIndex - to.nodeIndex) === 1) {
      const forward = tx > fx;
      const a = forward ? from.right : from.left;
      const b = forward ? to.left - 4 : to.right + 4;
      const y1 = centerY(from) + offset(anchors.from ?? 0, from.bottom - from.top);
      const y2 = centerY(to) + offset(anchors.to ?? 0, to.bottom - to.top);
      const mid = (a + b) / 2;
      return { d: path([a, y1], [mid, y1], [mid, y2], [b, y2]), labelX: mid, labelY: Math.min(y1, y2) - 8, showLabel: shortLabel && Math.abs(b - a) >= (edge.label?.length ?? 0) * 5 + 7 };
    }
    const y = Math.min(from.top, to.top) - 10;
    return { d: path([fx, from.top], [fx, y], [tx, y], [tx, to.top - 4]), labelX: (fx + tx) / 2, labelY: y - 5, showLabel: shortLabel };
  }
  const down = to.laneIndex > from.laneIndex;
  const start = down ? from.bottom : from.top;
  const finish = down ? to.top - 4 : to.bottom + 4;
  const leave = down ? firstLane.bottom + 10 : firstLane.top - 10;
  const enter = down ? lastLane.top - 10 : lastLane.bottom + 10;
  if (Math.abs(from.laneIndex - to.laneIndex) === 1) {
    const y = (leave + enter) / 2 + Math.max(-8, Math.min(8, channel));
    return { d: path([fx, start], [fx, y], [tx, y], [tx, finish]), labelX: (fx + tx) / 2, labelY: y - 5, showLabel: shortLabel && Math.abs(tx - fx) > 85 };
  }
  // Connections that skip a lane travel around the outer gutter of the board.
  const inset = 5 + Math.max(0, Math.min(10, Math.abs(channel)));
  const gutter = (fx + tx) / 2 > boardWidth / 2 ? boardWidth - inset : inset;
  return { d: path([fx, start], [fx, leave], [gutter, leave], [gutter, enter], [tx, enter], [tx, finish]), labelX: (fx + gutter) / 2, labelY: leave - 5, showLabel: shortLabel && Math.abs(fx - gutter) > 100 };
}
