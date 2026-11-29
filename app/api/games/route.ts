"use server"
import { NextResponse } from "next/server";
import prisma from "../../../lib/prisma";
import { getCurrentUserId } from "../../../lib/auth-helpers";

//userIDから全game情報を検索
export async function GET() {
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
  }

  const games = await prisma.game.findMany({
    where: { userId },
    include: {
      hanshuangs: {
        include: { scores: true },
      },
    },
  });

  return NextResponse.json(games);
}