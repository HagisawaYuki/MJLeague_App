"use client"

import { Box, Text } from "@chakra-ui/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Manual from "../../../components/Manual/Manual";

export default function Home() {
    const searchParams = useSearchParams();
    const [name, setName] = useState<string>("");
    useEffect(() => {
        const _name = searchParams ? searchParams.get('name') : "";
        setName(_name ? _name : "")
    }, [searchParams])
  return (
    <Box className="app-page-card app-page-card-narrow">
      <Box className="app-page-heading">
        <Box>
          <Text className="app-page-eyebrow">MANUAL DETAIL</Text>
          <Text as="h1" fontSize="2xl" fontWeight="900">操作方法</Text>
        </Box>
      </Box>
      <Manual name={name} />
    </Box>
  );
}
