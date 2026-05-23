import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });

  const flow = await prisma.flow.findFirst({
    where: { id, userId: user.id },
  });

  if (!flow) return NextResponse.json({ error: "플로우를 찾을 수 없습니다." }, { status: 404 });

  return NextResponse.json({
    flow: {
      ...flow,
      nodes: JSON.parse(flow.nodes),
      edges: JSON.parse(flow.edges),
    },
  });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });

  const flow = await prisma.flow.findFirst({ where: { id, userId: user.id } });
  if (!flow) return NextResponse.json({ error: "플로우를 찾을 수 없습니다." }, { status: 404 });

  const body = await req.json() as { name?: string; nodes?: unknown; edges?: unknown };

  const updated = await prisma.flow.update({
    where: { id },
    data: {
      ...(body.name !== undefined && { name: body.name }),
      ...(body.nodes !== undefined && { nodes: JSON.stringify(body.nodes) }),
      ...(body.edges !== undefined && { edges: JSON.stringify(body.edges) }),
    },
  });

  return NextResponse.json({ flow: updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({ where: { email: session.user.email } });
  if (!user) return NextResponse.json({ error: "사용자를 찾을 수 없습니다." }, { status: 404 });

  const flow = await prisma.flow.findFirst({ where: { id, userId: user.id } });
  if (!flow) return NextResponse.json({ error: "플로우를 찾을 수 없습니다." }, { status: 404 });

  await prisma.flow.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
