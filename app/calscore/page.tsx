"use client"
import { Box, NumberInput, Table, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";

export default function Create() {
    const [scores, setScores] = useState<string[]>(["0","0","0","0"]);
    const [chips, setChips] = useState<string[]>(["0","0","0","0"]);
    const [points, setPoints] = useState<number[]>([0,0,0,0]);

    

    const checkScores = (): boolean => {
        let sumScores = 0;
        for(const _score of scores){
            const score = Number(_score);
            sumScores += score;
        }
        return sumScores === 100000;
    }

    

    //ウマオカ、レートを計算
    useEffect(() => {
        //五捨六入する関数
        // const roundToFiveSix = (value: number): number => {
        //     const integer = Math.floor(value);
        //     const decimal = value - integer;
          
        //     const tenth = Math.floor(decimal * 10);
          
        //     if (tenth <= 5) {
        //       return Math.floor(value);
        //     } else {
        //       return Math.ceil(value);
        //     }
        // }
        //ウマオカ、レート定義
        const uma = [20000, 10000, -10000, -20000];
        const oka = [20000, 0, 0, 0];
        const rate = 50;
        //ここからウマオカ計算
        const indexed = scores.map((score, idx) => ({
            value: Number(score),
            index: idx,
        }));
          
        // 降順でソート
        indexed.sort((a, b) => b.value - a.value);
        // 数値の降順配列
        const sortedScores = indexed.map(item => item.value);
        // 元のインデックス順を表す配列
        const sortedIndices = indexed.map(item => item.index);

        // const afterUmaOkaScores = sortedScores.map((score, i) => roundToFiveSix((score + uma[i] + oka[i] - 30000) / 1000) * rate);
        const afterUmaOkaScores = sortedScores.map((score, i) => Math.round((score + uma[i] + oka[i] - 30000) / 1000 * rate));

        const originalOrderScores: number[] = [];

        sortedIndices.forEach((originalIndex, sortedIndex) => {
            originalOrderScores[originalIndex] = afterUmaOkaScores[sortedIndex];
        });
        setPoints(originalOrderScores);
        // registerName.scores.forEach((regname, idx) => setValue(regname, originalOrderScores[idx]));
        // registerName.chips.forEach((regname, idx) => setValue(regname, Number(chips[idx])));
        
    }, [scores, chips]);
    
    return(
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">SCORE CALCULATION</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">スコア計算</Text>
                </Box>
            </Box>
            <Table.ScrollArea className="app-score-table" borderWidth="0">
                <Table.Root size="sm">
                    <Table.Header>
                        <Table.Row>
                            <Table.ColumnHeader></Table.ColumnHeader>
                            <Table.ColumnHeader textAlign="center">プレイヤー1</Table.ColumnHeader>
                            <Table.ColumnHeader textAlign="center">プレイヤー2</Table.ColumnHeader>
                            <Table.ColumnHeader textAlign="center">プレイヤー3</Table.ColumnHeader>
                            <Table.ColumnHeader textAlign="center">プレイヤー4</Table.ColumnHeader>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        <Table.Row>
                            <Table.Cell><Text fontWeight="800">スコア</Text></Table.Cell>
                            {scores.map((score, i) => (
                                <Table.Cell key={i}><NumberInput.Root value={score} onValueChange={(e) => setScores(scores.map((v, j) => i === j ? e.value : v))}><NumberInput.Control /><NumberInput.Input /></NumberInput.Root></Table.Cell>
                            ))}
                        </Table.Row>
                        <Table.Row>
                            <Table.Cell><Text fontWeight="800">チップ</Text></Table.Cell>
                            {chips.map((chip, i) => (
                                <Table.Cell key={i}><NumberInput.Root value={chip} onValueChange={(e) => setChips(chips.map((v, j) => i === j ? e.value : v))}><NumberInput.Control /><NumberInput.Input /></NumberInput.Root></Table.Cell>
                            ))}
                        </Table.Row>
                        <Table.Row>
                            <Table.Cell><Text fontWeight="800">ポイント</Text></Table.Cell>
                            {points.map((point, i) => <Table.Cell key={i} textAlign="center"><Text className="app-result-value" fontSize="lg">{point}</Text></Table.Cell>)}
                        </Table.Row>
                    </Table.Body>
                </Table.Root>
            </Table.ScrollArea>
            {!checkScores() && <Text role="alert" mt={4}>点数の合計は100,000点にしてください</Text>}
        </Box>
    )
}