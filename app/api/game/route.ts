"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";
import { parseJsonBody } from "../../../lib/request";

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

  const existingGame = await prisma.game.findUnique({ where: { id } });
  if (!existingGame) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }
  if (existingGame.userId !== userId) {
    return NextResponse.json({ message: "このゲームへの権限がありません" }, { status: 403 });
  }

  const game = await prisma.game.findUnique({
    where: { id },
    include: {
      hanshuangs: { include: { scores: true } },
    },
  });

  return NextResponse.json(game);
}

//Game作成
export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ isPlayers?: unknown; date?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { isPlayers, date } = parsed.data;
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

  const parsed = await parseJsonBody<{ id?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { id } = parsed.data;
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なゲームIDです" }, { status: 400 });
  }

  const existingGame = await prisma.game.findUnique({ where: { id: id as number } });
  if (!existingGame) {
    return NextResponse.json({ message: "ゲームが見つかりません" }, { status: 404 });
  }
  if (existingGame.userId !== userId) {
    return NextResponse.json({ message: "このゲームへの権限がありません" }, { status: 403 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hanshuangScore.deleteMany({
      where: { hanshuang: { gameId: existingGame.id } },
    });
    await tx.hanshuang.deleteMany({ where: { gameId: existingGame.id } });
    await tx.game.delete({ where: { id: existingGame.id } });
  });

  return NextResponse.json({ success: true });
}