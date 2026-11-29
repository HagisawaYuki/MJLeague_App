"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";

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

  const hanshuang = await prisma.hanshuang.findFirst({
    where: { id: hanshuangId, game: { userId } },
  });

  if (!hanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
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

  const { hanshuangId } = await req.json();
  if (!Number.isInteger(hanshuangId)) {
    return NextResponse.json({ message: "不正な半荘IDです" }, { status: 400 });
  }

  const hanshuang = await prisma.hanshuang.findFirst({
    where: { id: hanshuangId, game: { userId } },
  });

  if (!hanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }

  await prisma.hanshuangScore.deleteMany({ where: { hanshuangId } });
  return NextResponse.json({ success: true });
}