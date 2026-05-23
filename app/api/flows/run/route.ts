import { NextRequest, NextResponse } from "next/server";
import type { FlowNode, FlowEdge } from "@/lib/engine/types";
import { executeFlow } from "@/lib/engine/executor";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json() as { 
      nodes: FlowNode[]; 
      edges: FlowEdge[] 
    };
    const { nodes, edges } = body;

    if (!Array.isArray(nodes) || !Array.isArray(edges)) {
      return NextResponse.json({ error: "nodes, edges 배열이 필요합니다." }, { status: 400 });
    }

    const result = executeFlow(nodes, edges);
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "알 수 없는 오류";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
