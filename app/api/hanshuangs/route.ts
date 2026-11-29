"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";

export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const gameId = Number(request.nextUrl.searchParams.get("gameId"));
  if (!Number.isInteger(gameId)) {
    return NextResponse.json({ message: "不正なゲームIDです" }, { status: 400 });
  }

  const existingGame = await prisma.game.findUnique({ where: { id: gameId } });
  if (!existingGame) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }
  if (existingGame.userId !== userId) {
    return NextResponse.json({ message: "このゲームへの権限がありません" }, { status: 403 });
  }

  const hanshuangs = await prisma.hanshuang.findMany({
    where: { gameId },
    include: { scores: true },
  });

  return NextResponse.json(hanshuangs);
}