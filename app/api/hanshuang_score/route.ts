"use server"
/**HanshuangScore情報関連 */

import prisma from "../../../lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { z } from 'zod';


// バリデーションスキーマの定義
const hanshuangScoreSchema = z.object({
    playerId: z.number().int().positive('無効なプレイヤーIDです'),
    hanshuangId: z.number().int().positive('無効な半荘IDです'),
    score: z.number().finite().int('スコアは整数でなければなりません'),
    chip: z.number().finite().int('チップは整数でなければなりません')
});

const hanshuangScoreUpdateSchema = z.object({
    id: z.number().int().positive('無効なスコアIDです'),
    playerId: z.number().int().positive('無効なプレイヤーIDです'),
    hanshuangId: z.number().int().positive('無効な半荘IDです'),
    score: z.number().finite().int('スコアは整数でなければなりません'),
    chip: z.number().finite().int('チップは整数でなければなりません')
});

//IDからgame情報を検索
export async function GET(request: NextRequest) {
    const id = Number(request.nextUrl.searchParams.get("id"));
      const score = await prisma.hanshuangScore.findUnique({
          where: { id },
      });
      return NextResponse.json(score);
  }

//1半荘の4人分のHanshuangScore作成
export async function POST(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ errors: [{ message: 'リクエストボディが不正です' }] }, { status: 400 });
    }

    const validationResult = hanshuangScoreSchema.safeParse(body);
    if (!validationResult.success) {
        return NextResponse.json({ errors: validationResult.error.issues }, { status: 400 });
    }

    const { playerId, hanshuangId, score, chip } = validationResult.data;
    const hanshuangScore = await prisma.hanshuangScore.create({
        data: {
            playerId,
            hanshuangId,
            score,
            chip
        }
    });
    return NextResponse.json(hanshuangScore);
}


//半荘情報を編集
export async function PUT(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ errors: [{ message: 'リクエストボディが不正です' }] }, { status: 400 });
    }

    const validationResult = hanshuangScoreUpdateSchema.safeParse(body);
    if (!validationResult.success) {
        return NextResponse.json({ errors: validationResult.error.issues }, { status: 400 });
    }

    const { id, score, chip, playerId, hanshuangId } = validationResult.data;
    const updatedScore = await prisma.hanshuangScore.update({
        where: { id },
        data: {
            score,
            chip,
            playerId,
            hanshuangId
        }
    });
    return NextResponse.json(updatedScore);
}

//HanshuangScore削除
export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  await prisma.hanshuangScore.delete({
      where: { id },
  })
}