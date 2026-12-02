"use client"

import { Box, HStack, NumberInput, RadioGroup, Switch, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";

export default function Home() {
    const [hu, setHu] = useState<number>(20);
    const [isMachi, setIsMachi] = useState(false)
    const [isAtama, setIsAtama] = useState(false)
    const [agari, setAgari] = useState<string>("0");
    const [yaoMentu, setYaoMentu] = useState<number[]>([0,0,0,0]);
    const [chunMentu, setChunMentu] = useState<number[]>([0,0,0,0]);

    const mentuName = ["明刻", "暗刻", "明槓", "暗槓"];

    useEffect(() => {
        let _hu = 20;
        //アガリ方
        _hu += Number(agari);
        //雀頭
        if(isAtama) _hu += 2;
        //待ち形
        if(isMachi) _hu += 2;
        //メンツ
        yaoMentu.forEach((count, idx) => {
            const para = 2 ** (idx + 1);
            _hu += count * para;
        })
        chunMentu.forEach((count, idx) => {
            const para = 2 ** (idx + 1) * 2;
            _hu += count * para;
        })
        setHu(_hu);
    }, [agari, isAtama, isMachi, chunMentu, yaoMentu])
  return (
    <Box className="app-page-card app-page-card-narrow">
      <Box className="app-page-heading">
        <Box>
          <Text className="app-page-eyebrow">FU CALCULATOR</Text>
          <Text as="h1" fontSize="2xl" fontWeight="900">符計算</Text>
        </Box>
      </Box>

      <Box display="grid" gap={5}>
        <Box borderWidth="1px" borderColor="border" borderRadius="14px" p={4}>
          <Text className="app-section-title" mb={3}>アガリ方</Text>
          <RadioGroup.Root value={agari} onValueChange={(e) => setAgari(e.value ? e.value : "0")}>
            <HStack gap="6" flexWrap="wrap">
              <RadioGroup.Item value="10"><RadioGroup.ItemHiddenInput /><RadioGroup.ItemIndicator /><RadioGroup.ItemText>門前ロン</RadioGroup.ItemText></RadioGroup.Item>
              <RadioGroup.Item value="2"><RadioGroup.ItemHiddenInput /><RadioGroup.ItemIndicator /><RadioGroup.ItemText>ツモ</RadioGroup.ItemText></RadioGroup.Item>
              <RadioGroup.Item value="0"><RadioGroup.ItemHiddenInput /><RadioGroup.ItemIndicator /><RadioGroup.ItemText>ロン</RadioGroup.ItemText></RadioGroup.Item>
            </HStack>
          </RadioGroup.Root>
        </Box>

        <Box className="app-form-grid">
          <Box borderWidth="1px" borderColor="border" borderRadius="14px" p={4}>
            <Text className="app-section-title" mb={3}>待ち形</Text>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap={3}><Text>その他</Text><Switch.Root checked={isMachi} onCheckedChange={(e) => setIsMachi(e.checked)}><Switch.HiddenInput /><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Root><Text textAlign="right">ペンチャン・カンチャン・単騎</Text></Box>
          </Box>
          <Box borderWidth="1px" borderColor="border" borderRadius="14px" p={4}>
            <Text className="app-section-title" mb={3}>雀頭</Text>
            <Box display="flex" alignItems="center" justifyContent="space-between" gap={3}><Text>その他</Text><Switch.Root checked={isAtama} onCheckedChange={(e) => setIsAtama(e.checked)}><Switch.HiddenInput /><Switch.Control><Switch.Thumb /></Switch.Control></Switch.Root><Text>役牌</Text></Box>
          </Box>
        </Box>

        <Box className="app-form-grid">
          <Box borderWidth="1px" borderColor="border" borderRadius="14px" p={4}>
            <Text className="app-section-title" mb={3}>幺九牌（メンツ数）</Text>
            <Box display="grid" gridTemplateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)' }} gap={3}>{yaoMentu.map((count, idx) => <Box key={idx} className="app-form-row"><Text>{mentuName[idx]}</Text><NumberInput.Root value={JSON.stringify(count)} onValueChange={(e) => setYaoMentu(yaoMentu.map((v, j) => idx === j ? Number(e.value) : v))}><NumberInput.Control /><NumberInput.Input /></NumberInput.Root></Box>)}</Box>
          </Box>
          <Box borderWidth="1px" borderColor="border" borderRadius="14px" p={4}>
            <Text className="app-section-title" mb={3}>中張牌（メンツ数）</Text>
            <Box display="grid" gridTemplateColumns={{ base: '1fr', sm: 'repeat(2, 1fr)' }} gap={3}>{chunMentu.map((count, idx) => <Box key={idx} className="app-form-row"><Text>{mentuName[idx]}</Text><NumberInput.Root value={JSON.stringify(count)} onValueChange={(e) => setChunMentu(chunMentu.map((v, j) => idx === j ? Number(e.value) : v))}><NumberInput.Control /><NumberInput.Input /></NumberInput.Root></Box>)}</Box>
          </Box>
        </Box>

        <Box className="app-result-panel" p={5} display="flex" alignItems="center" justifyContent="flex-end" gap={4}>
          <Text fontSize="lg" fontWeight="800">{hu}符</Text><Text fontSize="lg">→</Text><Text className="app-result-value" fontSize="2xl">{Math.ceil(hu / 10) * 10}符</Text>
        </Box>
      </Box>
    </Box>
  );
}