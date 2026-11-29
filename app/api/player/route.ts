"use server"
import { NextRequest, NextResponse } from "next/server"
import prisma from "../../../lib/prisma"
import { z } from 'zod';


// バリデーションスキーマの定義
const playerSchema = z.object({
    name: z.string().min(1, '名前は必須です'),
    userId: z.string().uuid('無効なユーザーIDです')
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
    //reqから入力された名前、userIDを取り出す
    const { name, userId } = await req.json();
    //名前が入力されていたらplayer情報を新規作成
    if(name && userId){
        // バリデーションを実行
        const validationResult = playerSchema.safeParse({ name, userId });
        if (!validationResult.success) {
            return NextResponse.json({ errors: validationResult.error.errors }, { status: 400 });
        }
        const player = await prisma.player.create({
            data: {
                name: name,
                userId: userId
            }
        });
        return NextResponse.json(player);
    }
}


//1Playerを編集
export async function PUT(req: NextRequest) {
    //reqから入力された名前、userIDを取り出す
    const { id, name } = await req.json();
    console.log("id: ", id);
    console.log("name: ", name);
    if (!id || !name) {
        return new Response("Missing id or name", { status: 400 });
    }
    const updatedPlayer = await prisma.player.update({
        where: { id }, // 編集対象のID
        data: {
            name: name
        },
    });
    return NextResponse.json(updatedPlayer);
}