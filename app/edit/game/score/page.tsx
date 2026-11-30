"use client"
import { Box, Button, Input, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { editHanshuangScore } from "../../../api/hanshuang_score";

export default function Home() {
    const router = useRouter();
    const [scoreID, setScoreID] = useState<number>(0);
    const [score, setScore] = useState<number>();
    const [chip, setChip] = useState<number>();
    
    const {
        register,
        // formState: { errors },
    } = useForm<{scoreID: number, score: number, chip: number, playerID: number, hanshuangID: number}>();
    
    useEffect(() => {
        const editGameScoreInit = async () => {
            //localStorageから試合するプレイヤーのidを取り出す
            const _score =  Number(localStorage.getItem("score"));
            const _chip =  Number(localStorage.getItem("chip"));
            setScore(_score);
            setChip(_chip);
            const _scoreID =  Number(localStorage.getItem("scoreID"));
            setScoreID(_scoreID);
            
        }
        editGameScoreInit();
    }, [router]);
    return (
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">EDIT SCORE</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">スコアを変更</Text>
                </Box>
            </Box>

            <Box display="grid" gap={5}>
                <Box borderWidth="1px" borderColor="border" borderRadius="14px" bg="gray.50" p={5}>
                    <Text mb={3} color="gray.600" fontWeight="800">変更前の値</Text>
                    <Box className="app-edit-score-summary">
                        <Box>
                            <Text className="app-edit-score-label">スコア</Text>
                            <Text className="app-edit-score-value">{score ?? '-'}pt</Text>
                        </Box>
                        <Box>
                            <Text className="app-edit-score-label">チップ</Text>
                            <Text className="app-edit-score-value">{chip ?? '-'}枚</Text>
                        </Box>
                    </Box>
                </Box>

                <form action={editHanshuangScore}>
                    <Input type="hidden" {...register('scoreID')} value={scoreID}></Input>
                    <Box display="grid" gap={5}>
                        <Box className="app-form-row">
                            <Text fontWeight="800">変更後のスコア</Text>
                            <Text className="app-muted" fontSize="sm">入力例：25000、-1000</Text>
                            <Input type="number" {...register('score')} placeholder="スコアを入力" required></Input>
                        </Box>
                        <Box className="app-form-row">
                            <Text fontWeight="800">変更後のチップ数</Text>
                            <Text className="app-muted" fontSize="sm">入力例：3、-2</Text>
                            <Input type="number" {...register('chip')} placeholder="チップ数を入力" required></Input>
                        </Box>
                        <Box display="flex" justifyContent={{ base: 'stretch', sm: 'flex-end' }}>
                            <Button className="app-button-primary" w={{ base: '100%', sm: 'auto' }} type="submit">
                                スコアを変更
                            </Button>
                        </Box>
                    </Box>
                </form>
            </Box>
        </Box>
    );
}
