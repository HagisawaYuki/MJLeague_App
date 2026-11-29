"use server";
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";

// 半荘を新規作成
export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { gameId } = await req.json();
  if (!Number.isInteger(gameId)) {
    return NextResponse.json({ message: "不正なゲームIDです" }, { status: 400 });
  }

  const game = await prisma.game.findFirst({ where: { id: gameId, userId } });
  if (!game) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }

  const hanshuang = await prisma.hanshuang.create({
    data: { gameId },
  });

  return NextResponse.json(hanshuang);
}

// Hanshuang削除
export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正な半荘IDです" }, { status: 400 });
  }

  const hanshuang = await prisma.hanshuang.findFirst({
    where: {
      id,
      game: { userId },
    },
  });

  if (!hanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hanshuangScore.deleteMany({ where: { hanshuangId: id } });
    await tx.hanshuang.delete({ where: { id } });
  });

  return NextResponse.json({ success: true });
}