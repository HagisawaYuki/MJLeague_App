"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";

//IDからgame情報を検索
export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なゲームIDです" }, { status: 400 });
  }

  const game = await prisma.game.findFirst({
    where: { id, userId },
    include: {
      hanshuangs: { include: { scores: true } },
    },
  });

  if (!game) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }

  return NextResponse.json(game);
}

//Game作成
export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { isPlayers, date } = await req.json();
  if (isPlayers !== "1" || typeof date !== "string" || !date.trim()) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const game = await prisma.game.create({
    data: { date: date.trim(), userId },
  });

  return NextResponse.json(game);
}

//Game削除
export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なゲームIDです" }, { status: 400 });
  }

  const game = await prisma.game.findFirst({ where: { id, userId } });
  if (!game) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hanshuangScore.deleteMany({
      where: { hanshuang: { gameId: game.id } },
    });
    await tx.hanshuang.deleteMany({ where: { gameId: game.id } });
    await tx.game.delete({ where: { id: game.id } });
  });

  return NextResponse.json({ success: true });
}