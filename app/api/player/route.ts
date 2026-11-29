"use server"
import { NextRequest, NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { z } from 'zod';


// バリデーションスキーマの定義
const playerSchema = z.object({
    name: z.string().trim().min(1, '名前は必須です'),
    userId: z.string().cuid('無効なユーザーIDです')
});

const playerUpdateSchema = z.object({
    id: z.number().int().positive('無効なプレイヤーIDです'),
    name: z.string().trim().min(1, '名前は必須です')
});



//１playerを探索
export async function GET(request: NextRequest) {
    const id = Number(request.nextUrl.searchParams.get("id"));
    const player = await prisma.player.findUnique({
        where: { id },
        include: {
            scores: true,
        },
    });
    return NextResponse.json(player);
};

//Playerを新規作成
export async function POST(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ errors: [{ message: 'リクエストボディが不正です' }] }, { status: 400 });
    }

    const validationResult = playerSchema.safeParse(body);
    if (!validationResult.success) {
        return NextResponse.json({ errors: validationResult.error.issues }, { status: 400 });
    }

    const { name, userId } = validationResult.data;
    const player = await prisma.player.create({
        data: {
            name,
            userId
        }
    });
    return NextResponse.json(player);
}


//1Playerを編集
export async function PUT(req: NextRequest) {
    let body: unknown;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json({ errors: [{ message: 'リクエストボディが不正です' }] }, { status: 400 });
    }

    const validationResult = playerUpdateSchema.safeParse(body);
    if (!validationResult.success) {
        return NextResponse.json({ errors: validationResult.error.issues }, { status: 400 });
    }

    const { id, name } = validationResult.data;
    const updatedPlayer = await prisma.player.update({
        where: { id },
        data: { name }
    });
    return NextResponse.json(updatedPlayer);
}