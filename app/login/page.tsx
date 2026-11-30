"use client";

import { Box, Button, Input, Text } from "@chakra-ui/react";
import { useState } from "react";
import { signIn } from 'next-auth/react';
import { useRouter } from "next/navigation";

export default function Home() {
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const res = await signIn('credentials', { redirect: false, username: name, password });
    setSubmitting(false);

    if (!res?.ok) {
      setError(res?.error ? `ログインに失敗しました: ${res.error}` : 'ログインに失敗しました');
    } else {
      router.replace('/home');
      router.refresh();
    }
  };

  return (
    <Box minH="calc(100vh - 180px)" display="grid" placeItems="center">
      <Box w={{ base: '100%', sm: '440px' }} borderWidth="1px" borderColor="border" borderRadius="20px" bg="white" p={{ base: 6, sm: 8 }} boxShadow="0 18px 45px rgba(15,23,42,.08)">
        <Text mb={1} color="blue.600" fontSize="sm" fontWeight="800">MJLEAGUE</Text>
        <Text mb={6} fontSize="3xl" fontWeight="800">ログイン</Text>
        <form onSubmit={handleSubmit}>
          {error && <Text role="alert" mb={4}>{error}</Text>}
          <Text mb={2} fontWeight="700">ユーザー名</Text>
          <Input w="100%" type="text" placeholder="ユーザー名を入力" value={name} required onChange={(e) => setName(e.target.value)} />
          <Text mt={5} mb={2} fontWeight="700">パスワード</Text>
          <Input w="100%" type="password" placeholder="パスワードを入力" value={password} required onChange={(e) => setPassword(e.target.value)} />
          <Button className="app-button-primary" w="100%" mt={6} type="submit" loading={submitting}>
            {submitting ? 'ログイン中...' : 'ログイン'}
          </Button>
        </form>
      </Box>
    </Box>
  );
}