"use server"
import { NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { getCurrentUserId } from "../../../lib/auth-helpers";

//userIDから全プレイヤー情報を取得する関数
export async function GET() {
    const userId = await getCurrentUserId();
    if (!userId) {
        return NextResponse.json({ message: "認証が必要です" }, { status: 401 });
    }

    const players = await prisma.player.findMany({
        where: { userId },
        include: { scores: true },
    });
    
    return NextResponse.json(players);
}