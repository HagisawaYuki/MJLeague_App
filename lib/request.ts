import { NextResponse } from "next/server";

export async function parseJsonBody<T>(req: Request): Promise<
  | { ok: true; data: T }
  | { ok: false; response: NextResponse }
> {
  try {
    const data = await req.json() as T;
    if (!data || typeof data !== "object") {
      return {
        ok: false,
        response: NextResponse.json({ message: "不正な入力です" }, { status: 400 }),
      };
    }
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ message: "不正なJSONです" }, { status: 400 }),
    };
  }
}
