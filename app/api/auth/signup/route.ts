export const runtime = 'nodejs'
import { hash } from "bcryptjs";

import { createUser, searchUserByName } from "../../user";
import { NextResponse } from "next/server";
import { parseJsonBody } from "../../../../lib/request";

export async function POST(req: Request) {
  const parsed = await parseJsonBody<{ name?: unknown; password?: unknown }>(req);
  if (!parsed.ok) return parsed.response;

  const { name, password } = parsed.data;
  if (typeof name !== "string" || !name.trim() || typeof password !== "string" || !password) {
    return NextResponse.json({ message: '名前とパスワードが必要です' }, { status: 400 });
  }

  try {
    const existingUser = await searchUserByName(name.trim());
    if (existingUser) {
      return NextResponse.json({ message: 'すでに登録されています' }, { status: 409 });
    }

    const hashedPassword = await hash(password, 10);

    await createUser(name.trim(), hashedPassword);

    return NextResponse.json({ message: 'ユーザー登録成功' }, { status: 201 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json({ message: 'すでに登録されています' }, { status: 409 });
    }

    return NextResponse.json({ message: 'サーバーエラー' }, { status: 500 });
  }
}