"use server";
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";
import { parseJsonBody } from "../../../lib/request";

// 半荘を新規作成
export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ gameId?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { gameId } = parsed.data;
  if (!Number.isInteger(gameId)) {
    return NextResponse.json({ message: "不正なゲームIDです" }, { status: 400 });
  }

  const existingGame = await prisma.game.findUnique({ where: { id: gameId as number } });
  if (!existingGame) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }
  if (existingGame.userId !== userId) {
    return NextResponse.json({ message: "このゲームへの権限がありません" }, { status: 403 });
  }

  const hanshuang = await prisma.hanshuang.create({
    data: { gameId: gameId as number },
  });
  return NextResponse.json(hanshuang);
}
// Hanshuang削除
export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ id?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { id } = parsed.data;
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正な半荘IDです" }, { status: 400 });
  }

  const existingHanshuang = await prisma.hanshuang.findUnique({
    where: { id: id as number },
    include: { game: true },
  });
  if (!existingHanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }
  if (existingHanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "この半荘への権限がありません" }, { status: 403 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hanshuangScore.deleteMany({ where: { hanshuangId: id as number } });
    await tx.hanshuang.delete({ where: { id: id as number } });
  });
  return NextResponse.json({ success: true });
}