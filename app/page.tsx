"use client";

import { Box, Button, Text } from "@chakra-ui/react";

export default function Home() {
  return (
    <Box minH="calc(100vh - 180px)" display="grid" placeItems="center">
      <Box w={{ base: '100%', sm: '520px' }} borderWidth="1px" borderColor="border" borderRadius="20px" bg="white" p={{ base: 6, sm: 10 }} textAlign="center" boxShadow="0 18px 45px rgba(15,23,42,.08)">
        <Text color="blue.600" fontSize="sm" fontWeight="800" letterSpacing="wide">MJLEAGUE</Text>
        <Text mt={2} mb={3} fontSize={{ base: '3xl', sm: '4xl' }} fontWeight="900">麻雀リーグを、もっと見やすく。</Text>
        <Text mb={8} color="gray.600">ゲーム結果・リーグ成績・点数表を一つの画面で管理できます。</Text>
        <Box display="grid" gridTemplateColumns={{ base: '1fr', sm: '1fr 1fr' }} gap={3}>
          <Button className="app-button-primary" asChild size="lg"><a href="/login">ログイン</a></Button>
          <Button className="app-button-secondary" asChild size="lg"><a href="/signup">新規登録</a></Button>
        </Box>
      </Box>
    </Box>
  );
}
