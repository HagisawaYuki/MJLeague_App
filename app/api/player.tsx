import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

export type PlayerWithHanshuangScore = Prisma.PlayerGetPayload<{
  include: { scores: true },
}>;

//userIDから全プレイヤー情報を取得する関数
export const searchAllPlayersByUserID = async (_userID?: string): Promise<PlayerWithHanshuangScore[]> => {
  void _userID;
  const res = await fetch("/api/players");
  if (!res.ok) {
    throw new Error("プレイヤー一覧の取得に失敗しました");
  }
  return await res.json();
};

//IDからプレイヤー情報を取得する関数
export const searchPlayerByID = async (id: number): Promise<PlayerWithHanshuangScore> => {
  const res = await fetch(`/api/player?id=${id}`);
  if (!res.ok) {
    throw new Error("プレイヤーの取得に失敗しました");
  }
  return await res.json();
}

//userID、nameからプレイヤー情報を新規作成する関数
export const createPlayer = async (formData: FormData) => {
  //formDataから入力された名前を取り出す
  const name = formData.get("name") as string;
  const res = await fetch("/api/player", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name }),
  });
  if (!res.ok) {
    throw new Error("プレイヤーの作成に失敗しました");
  }
}

//player名を変更する関数
export const editPlayerName = async (formData: FormData) => {
  //formDataから入力された名前を取り出す
  const name = formData.get("name") as string;
  const id = Number(formData.get("playerID"));
  const res = await fetch("/api/player", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, name }),
  });
  if (!res.ok) {
    throw new Error("プレイヤー名の変更に失敗しました");
  }
  redirect("/home");
};


