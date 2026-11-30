"use client"

import { Box, Link, Text } from "@chakra-ui/react";
import { RiArrowRightLine } from "react-icons/ri";

export default function Home() {
  return (
    <Box className="app-page-card app-page-card-narrow">
      <Box className="app-page-heading">
        <Box>
          <Text className="app-page-eyebrow">MANUAL</Text>
          <Text as="h1" fontSize="2xl" fontWeight="900">マニュアル</Text>
        </Box>
      </Box>
      <Box className="app-menu-card">
        <Link className="app-menu-link" href="/manual/details?name=create_game">
          <Text>ゲーム・半荘作成</Text><RiArrowRightLine />
        </Link>
        <Link className="app-menu-link" href="/manual/details?name=create_player">
          <Text>プレイヤー追加</Text><RiArrowRightLine />
        </Link>
      </Box>
    </Box>
  );
}
