"use client";

import { Box, Button, Input, Text } from "@chakra-ui/react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, password }),
      });

      const data = await res.json().catch(() => ({ message: "サーバーからの応答を処理できませんでした" }));

      if (res.status === 201) {
        router.push("/login");
      } else {
        setError(data.message ? `登録に失敗しました: ${data.message}` : '登録に失敗しました');
      }
    } catch {
      setError("登録処理を完了できませんでした。通信状況を確認してください。");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box minH="calc(100vh - 180px)" display="grid" placeItems="center">
      <Box w={{ base: '100%', sm: '440px' }} borderWidth="1px" borderColor="border" borderRadius="20px" bg="white" p={{ base: 6, sm: 8 }} boxShadow="0 18px 45px rgba(15,23,42,.08)">
        <Text mb={1} color="blue.600" fontSize="sm" fontWeight="800">MJLEAGUE</Text>
        <Text mb={6} fontSize="3xl" fontWeight="800">新規登録</Text>
        <form onSubmit={handleSignup}>
          {error && <Text role="alert" mb={4}>{error}</Text>}
          <Text mb={2} fontWeight="700">ユーザー名</Text>
          <Input w="100%" type="text" value={name} placeholder="ユーザー名を入力" required minLength={2} onChange={(e) => setName(e.target.value)} />
          <Text mt={5} mb={2} fontWeight="700">パスワード</Text>
          <Input w="100%" type="password" value={password} placeholder="パスワードを入力" required minLength={8} onChange={(e) => setPassword(e.target.value)} />
          <Button className="app-button-primary" w="100%" mt={6} type="submit" loading={submitting}>
            {submitting ? '登録中...' : '登録'}
          </Button>
        </form>
      </Box>
    </Box>
  );
}