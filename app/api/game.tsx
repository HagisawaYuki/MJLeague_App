/**Game情報関連 */

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

// import { deleteHanshuang, searchHanshuangsByGameID } from "./hanshuang";
//hanshuangs情報とscores情報を含んだGameの型
export type GameWithHanshuangsAndScores = Prisma.GameGetPayload<{
  include: {
    hanshuangs: {
      include: {
        scores: true,
      },
    },
  }
}>

//userIDから全ゲーム情報を取得する関数
export const searchGamesByUserID = async (_userID?: string): Promise<GameWithHanshuangsAndScores[]> => {
  void _userID;
  const res = await fetch("/api/games");
  if (!res.ok) {
    throw new Error("ゲーム一覧の取得に失敗しました");
  }
  return await res.json();
};

//IDからゲーム情報を取得する関数
export const searchGameByID = async (id: number): Promise<GameWithHanshuangsAndScores> => {
  const res = await fetch(`/api/game?id=${id}`);
  if (!res.ok) {
    throw new Error("ゲームの取得に失敗しました");
  }
  return await res.json();
};


//userID、nameからプレイヤー情報を新規作成する関数
export const createGame = async (formData: FormData) => {
  //formDataから入力された名前を取り出す
  const isPlayers = formData.get("isPlayers") as string;
  const date = formData.get("date") as string;
  const res = await fetch("/api/game", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isPlayers, date }),
  });
  if (!res.ok) {
    throw new Error("ゲームの作成に失敗しました");
  }
  redirect("/home");
}

//選択されたゲームを削除する関数
export const deleteGame = async (ids: number[]) => {
  for (const id of ids) {
    const res = await fetch("/api/game", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (!res.ok) {
      throw new Error("ゲームの削除に失敗しました");
    }
  }
  window.location.reload();
}