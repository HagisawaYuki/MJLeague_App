"use client"
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Button, Input, Text } from "@chakra-ui/react";
// import { signOut, useSession } from "next-auth/react";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });

      const data = await res.json().catch(() => ({ message: "サーバーからの応答を処理できませんでした" }));

      if (res.status === 201) {
        alert("登録成功！ログインしてください");
        router.push("/login");
      } else {
        alert(`エラー: ${data.message ?? "登録に失敗しました"}`);
      }
    } catch {
      alert("エラー: サーバーに接続できませんでした");
    }
  };

  // const { status } = useSession();

  // useEffect(() => {
  //   if (status === 'authenticated') {
  //     // 既にログインしている場合はセッションをクリア
  //     signOut({ redirect: false });
  //   }
  // }, [status]);

  return (
    <Box display="flex" justifyContent='center'>
      <Box bg="#EEE" w="40%" mt="5%" p="5%">
        <Text fontSize="2xl" mb={4}>新規登録</Text>
        <form onSubmit={handleSignup}>
          <Text>ユーザー名</Text>
          <Input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Text mt={4}>パスワード</Text>
          <Input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button mt={6} colorScheme="blue" type="submit">登録</Button>
        </form>
      </Box>
    </Box>
  );
}