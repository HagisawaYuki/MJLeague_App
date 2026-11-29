"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";
import { parseJsonBody } from "../../../lib/request";

//hanshuangIDから全hanshuang_score情報を検索
export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const hanshuangId = Number(request.nextUrl.searchParams.get("hanshuangId"));
  if (!Number.isInteger(hanshuangId)) {
    return NextResponse.json({ message: "不正な半荘IDです" }, { status: 400 });
  }

  const existingHanshuang = await prisma.hanshuang.findUnique({
    where: { id: hanshuangId },
    include: { game: true },
  });
  if (!existingHanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }
  if (existingHanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "この半荘への権限がありません" }, { status: 403 });
  }

  const scores = await prisma.hanshuangScore.findMany({
    where: { hanshuangId },
  });

  return NextResponse.json(scores);
}

//HanshuangScore削除
export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ hanshuangId?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { hanshuangId } = parsed.data;
  if (!Number.isInteger(hanshuangId)) {
    return NextResponse.json({ message: "不正な半荘IDです" }, { status: 400 });
  }

  const existingHanshuang = await prisma.hanshuang.findUnique({
    where: { id: hanshuangId as number },
    include: { game: true },
  });
  if (!existingHanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }
  if (existingHanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "この半荘への権限がありません" }, { status: 403 });
  }

  await prisma.hanshuangScore.deleteMany({ where: { hanshuangId: hanshuangId as number } });
  return NextResponse.json({ success: true });
}