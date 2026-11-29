"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";
import { parseJsonBody } from "../../../lib/request";

export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なプレイヤーIDです" }, { status: 400 });
  }

  const existingPlayer = await prisma.player.findUnique({ where: { id } });
  if (!existingPlayer) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }
  if (existingPlayer.userId !== userId) {
    return NextResponse.json({ message: "このプレイヤーへの権限がありません" }, { status: 403 });
  }

  const player = await prisma.player.findUnique({
    where: { id },
    include: { scores: true },
  });
  return NextResponse.json(player);
}

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ name?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { name } = parsed.data;
  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ message: "名前が必要です" }, { status: 400 });
  }

  const player = await prisma.player.create({
    data: { name: name.trim(), userId },
  });
  return NextResponse.json(player);
}

export async function PUT(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ id?: unknown; name?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { id, name } = parsed.data;
  if (!Number.isInteger(id) || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const existingPlayer = await prisma.player.findUnique({ where: { id: id as number } });
  if (!existingPlayer) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }
  if (existingPlayer.userId !== userId) {
    return NextResponse.json({ message: "このプレイヤーへの権限がありません" }, { status: 403 });
  }

  const updatedPlayer = await prisma.player.update({
    where: { id: id as number },
    data: { name: name.trim() },
  });
  return NextResponse.json(updatedPlayer);
}

export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ id?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { id } = parsed.data;
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なプレイヤーIDです" }, { status: 400 });
  }

  const existingPlayer = await prisma.player.findUnique({ where: { id: id as number } });
  if (!existingPlayer) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }
  if (existingPlayer.userId !== userId) {
    return NextResponse.json({ message: "このプレイヤーへの権限がありません" }, { status: 403 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hanshuangScore.deleteMany({ where: { playerId: id as number } });
    await tx.player.delete({ where: { id: id as number } });
  });
  return NextResponse.json({ success: true });
}