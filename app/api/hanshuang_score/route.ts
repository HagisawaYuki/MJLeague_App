"use server"
/**HanshuangScore情報関連 */

import prisma from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserId } from "../../../lib/auth-helpers";


//IDからgame情報を検索
export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なスコアIDです" }, { status: 400 });
  }

  const score = await prisma.hanshuangScore.findFirst({
    where: {
      id,
      hanshuang: { game: { userId } },
    },
  });

  if (!score) {
    return NextResponse.json({ message: "スコアが見つかりません" }, { status: 404 });
  }

  return NextResponse.json(score);
}

//1半荘の4人分のHanshuangScore作成
export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { playerId, hanshuangId, score, chip } = await req.json();
  if (!Number.isInteger(playerId) || !Number.isInteger(hanshuangId)
    || !Number.isInteger(score) || !Number.isInteger(chip)) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const player = await prisma.player.findFirst({ where: { id: playerId, userId } });
  const hanshuang = await prisma.hanshuang.findFirst({
    where: { id: hanshuangId, game: { userId } },
  });

  if (!player || !hanshuang) {
    return NextResponse.json({ message: "プレイヤーまたは半荘が見つかりません" }, { status: 404 });
  }

  const hanshuangScore = await prisma.hanshuangScore.create({
    data: { playerId, hanshuangId, score, chip },
  });

  return NextResponse.json(hanshuangScore);
}


//半荘情報を編集
export async function PUT(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { id, score, chip, playerId, hanshuangId } = await req.json();
  if (!Number.isInteger(id) || !Number.isInteger(score) || !Number.isInteger(chip)
    || !Number.isInteger(playerId) || !Number.isInteger(hanshuangId)) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const ownedScore = await prisma.hanshuangScore.findFirst({
    where: {
      id,
      hanshuang: { game: { userId } },
    },
  });
  const player = await prisma.player.findFirst({ where: { id: playerId, userId } });
  const hanshuang = await prisma.hanshuang.findFirst({
    where: { id: hanshuangId, game: { userId } },
  });

  if (!ownedScore || !player || !hanshuang) {
    return NextResponse.json({ message: "更新対象が見つかりません" }, { status: 404 });
  }

  const updatedScore = await prisma.hanshuangScore.update({
    where: { id },
    data: { score, chip, playerId, hanshuangId },
  });

  return NextResponse.json(updatedScore);
}

//HanshuangScore削除
export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なスコアIDです" }, { status: 400 });
  }

  const ownedScore = await prisma.hanshuangScore.findFirst({
    where: {
      id,
      hanshuang: { game: { userId } },
    },
  });

  if (!ownedScore) {
    return NextResponse.json({ message: "スコアが見つかりません" }, { status: 404 });
  }

  await prisma.hanshuangScore.delete({ where: { id } });
  return NextResponse.json({ success: true });
}