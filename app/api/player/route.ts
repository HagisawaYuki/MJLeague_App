"use server"
import { NextRequest, NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";


//１playerを探索
export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なプレイヤーIDです" }, { status: 400 });
  }

  const player = await prisma.player.findFirst({
    where: { id, userId },
    include: { scores: true },
  });

  if (!player) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }

  return NextResponse.json(player);
};

//Playerを新規作成
export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { name } = await req.json();
  if (typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ message: "名前が必要です" }, { status: 400 });
  }

  const player = await prisma.player.create({
    data: { name: name.trim(), userId },
  });

  return NextResponse.json(player);
}


//1Playerを編集
export async function PUT(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { id, name } = await req.json();
  if (!Number.isInteger(id) || typeof name !== "string" || !name.trim()) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const ownedPlayer = await prisma.player.findFirst({
    where: { id, userId },
  });

  if (!ownedPlayer) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }

  const updatedPlayer = await prisma.player.update({
    where: { id },
    data: { name: name.trim() },
  });

  return NextResponse.json(updatedPlayer);
}

// プレイヤー削除
export async function DELETE(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const { id } = await req.json();
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なプレイヤーIDです" }, { status: 400 });
  }

  const player = await prisma.player.findFirst({
    where: { id, userId },
  });

  if (!player) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.hanshuangScore.deleteMany({ where: { playerId: id } });
    await tx.player.delete({ where: { id } });
  });

  return NextResponse.json({ success: true });
}