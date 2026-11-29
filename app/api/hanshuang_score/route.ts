"use server"
/**HanshuangScore情報関連 */

import prisma from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUserId } from "../../../lib/auth-helpers";
import { parseJsonBody } from "../../../lib/request";

export async function GET(request: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const id = Number(request.nextUrl.searchParams.get("id"));
  if (!Number.isInteger(id)) {
    return NextResponse.json({ message: "不正なスコアIDです" }, { status: 400 });
  }

  const existingScore = await prisma.hanshuangScore.findUnique({
    where: { id },
    include: { hanshuang: { include: { game: true } } },
  });
  if (!existingScore) {
    return NextResponse.json({ message: "スコアが見つかりません" }, { status: 404 });
  }
  if (existingScore.hanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "このスコアへの権限がありません" }, { status: 403 });
  }

  return NextResponse.json(existingScore);
}

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ playerId?: unknown; hanshuangId?: unknown; score?: unknown; chip?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { playerId, hanshuangId, score, chip } = parsed.data;
  if (!Number.isInteger(playerId) || !Number.isInteger(hanshuangId)
    || !Number.isInteger(score) || !Number.isInteger(chip)) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const player = await prisma.player.findUnique({ where: { id: playerId as number } });
  if (!player) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }
  if (player.userId !== userId) {
    return NextResponse.json({ message: "このプレイヤーへの権限がありません" }, { status: 403 });
  }

  const hanshuang = await prisma.hanshuang.findUnique({
    where: { id: hanshuangId as number },
    include: { game: true },
  });
  if (!hanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }
  if (hanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "この半荘への権限がありません" }, { status: 403 });
  }

  const hanshuangScore = await prisma.hanshuangScore.create({
    data: { playerId: playerId as number, hanshuangId: hanshuangId as number, score: score as number, chip: chip as number },
  });
  return NextResponse.json(hanshuangScore);
}

export async function PUT(req: NextRequest) {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const parsed = await parseJsonBody<{ id?: unknown; score?: unknown; chip?: unknown; playerId?: unknown; hanshuangId?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { id, score, chip, playerId, hanshuangId } = parsed.data;
  if (!Number.isInteger(id) || !Number.isInteger(score) || !Number.isInteger(chip)
    || !Number.isInteger(playerId) || !Number.isInteger(hanshuangId)) {
    return NextResponse.json({ message: "不正な入力です" }, { status: 400 });
  }

  const existingScore = await prisma.hanshuangScore.findUnique({
    where: { id: id as number },
    include: { hanshuang: { include: { game: true } } },
  });
  if (!existingScore) {
    return NextResponse.json({ message: "スコアが見つかりません" }, { status: 404 });
  }
  if (existingScore.hanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "このスコアへの権限がありません" }, { status: 403 });
  }

  const player = await prisma.player.findUnique({ where: { id: playerId as number } });
  if (!player) {
    return NextResponse.json({ message: "プレイヤーが見つかりません" }, { status: 404 });
  }
  if (player.userId !== userId) {
    return NextResponse.json({ message: "このプレイヤーへの権限がありません" }, { status: 403 });
  }

  const hanshuang = await prisma.hanshuang.findUnique({
    where: { id: hanshuangId as number },
    include: { game: true },
  });
  if (!hanshuang) {
    return NextResponse.json({ message: "半荘が見つかりません" }, { status: 404 });
  }
  if (hanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "この半荘への権限がありません" }, { status: 403 });
  }

  const updatedScore = await prisma.hanshuangScore.update({
    where: { id: id as number },
    data: { score: score as number, chip: chip as number, playerId: playerId as number, hanshuangId: hanshuangId as number },
  });
  return NextResponse.json(updatedScore);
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
    return NextResponse.json({ message: "不正なスコアIDです" }, { status: 400 });
  }

  const existingScore = await prisma.hanshuangScore.findUnique({
    where: { id: id as number },
    include: { hanshuang: { include: { game: true } } },
  });
  if (!existingScore) {
    return NextResponse.json({ message: "スコアが見つかりません" }, { status: 404 });
  }
  if (existingScore.hanshuang.game.userId !== userId) {
    return NextResponse.json({ message: "このスコアへの権限がありません" }, { status: 403 });
  }

  await prisma.hanshuangScore.delete({ where: { id: id as number } });
  return NextResponse.json({ success: true });
}