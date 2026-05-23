import dagre from "@dagrejs/dagre";
import type { Edge } from "@xyflow/react";
import type { FlowNode } from "@/store/flowStore";

const NODE_WIDTH = 208;  // w-52 = 13rem = 208px
const NODE_HEIGHT = 120; // 노드 카드 평균 높이

export type LayoutDirection = "LR" | "TB" | "RL" | "BT";

/**
 * dagre 알고리즘으로 노드를 계층형으로 배치한다.
 * direction: LR(좌→우) | TB(위→아래) | RL(우→좌) | BT(아래→위)
 */
export function layoutNodes(
  nodes: FlowNode[],
  edges: Edge[],
  direction: LayoutDirection = "LR"
): FlowNode[] {
  const graph = new dagre.graphlib.Graph();
  graph.setDefaultEdgeLabel(() => ({}));
  graph.setGraph({ rankdir: direction, nodesep: 60, ranksep: 80 });

  for (const node of nodes) {
    graph.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT });
  }
  for (const edge of edges) {
    graph.setEdge(edge.source, edge.target);
  }

  dagre.layout(graph);

  return nodes.map((node) => {
    const { x, y } = graph.node(node.id);
    // dagre는 노드 중심 좌표 반환 → React Flow는 좌상단 기준이므로 보정
    return {
      ...node,
      position: {
        x: x - NODE_WIDTH / 2,
        y: y - NODE_HEIGHT / 2,
      },
    };
  });
}
