"use client"
import { Box, Button, Input, Table, Tabs, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { PlayerWithHanshuangScore, searchPlayerByID } from "../../api/player";
import { GameWithHanshuangsAndScores, searchGameByID } from "../../api/game";
import { createHanshuangScores } from "../../api/hanshuang_score";

type formData = {
    player1: number,
    score1: number, 
    chip1: number, 
    player2: number,
    score2: number, 
    chip2: number, 
    player3: number,
    score3: number, 
    chip3: number, 
    player4: number,
    score4: number, 
    chip4: number,
    gameID: number
}

const registerName = {
    scores: ["score1", "score2", "score3", "score4"] as const,
    chips: ["chip1", "chip2", "chip3", "chip4"] as const,
    players: ["player1", "player2", "player3", "player4"] as const
}
export default function Create() {

    const router = useRouter();
    const [players, setPlayers] = useState<PlayerWithHanshuangScore[]>();
    const [game, setGame] = useState<GameWithHanshuangsAndScores>();
    const [scores, setScores] = useState<string[]>(["0","0","0","0"]);
    const [chips, setChips] = useState<string[]>(["0","0","0","0"]);
    const [points, setPoints] = useState<number[]>([0,0,0,0]);

    const {
        register,
        setValue
        // formState: { errors },
    } = useForm<formData>();

    const checkScores = (): boolean => {
        let sumScores = 0;
        for(const _score of scores){
            const score = Number(_score);
            sumScores += score;
        }
        return sumScores === 100000;
    }

    useEffect(() => {
        const createHanshuangInit = async () => {
            //localStorageから試合するプレイヤーのidを取り出す
            const local_players =  localStorage.getItem("players");
            //player情報をplayerIDから取得し、保存
            if(local_players){
                const _playersID: number[] = JSON.parse(local_players);
                const searchedPlayer1 = await searchPlayerByID(_playersID[0]);
                const searchedPlayer2 = await searchPlayerByID(_playersID[1]);
                const searchedPlayer3 = await searchPlayerByID(_playersID[2]);
                const searchedPlayer4 = await searchPlayerByID(_playersID[3]);
                if(searchedPlayer1 && searchedPlayer2 && searchedPlayer3 && searchedPlayer4){
                 setPlayers([searchedPlayer1, searchedPlayer2, searchedPlayer3, searchedPlayer4]);
                }
            }
            
            //localStorageからgameIDを取り出す
            const _gameID = Number(localStorage.getItem("gameID"));
            const search_game = await searchGameByID(_gameID);
            if(search_game){
                setGame(search_game);
            }
        }
        createHanshuangInit();
    }, [router]);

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
        registerName.scores.forEach((regname, idx) => setValue(regname, originalOrderScores[idx]));
        registerName.chips.forEach((regname, idx) => setValue(regname, Number(chips[idx])));
        
    }, [scores, chips, setValue]);
    
    return(
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">NEW HANSHUANG</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">半荘を作成</Text>
                </Box>
            </Box>

            {!players || !game ? (
                <Box className="app-state-card" role="status">
                    <Text>ゲーム情報を読み込んでいます...</Text>
                </Box>
            ) : (
                <Tabs.Root defaultValue="point" className="app-hanshuang-tabs">
                    <Tabs.List className="app-hanshuang-tab-list">
                        <Tabs.Trigger value="score">精算後スコア</Tabs.Trigger>
                        <Tabs.Trigger value="point">素点から計算</Tabs.Trigger>
                    </Tabs.List>

                    <Tabs.Content value="score">
                        <form action={createHanshuangScores}>
                            {registerName.players.map((regname, idx) => (
                                <Input type="hidden" key={idx} {...register(regname)} value={players[idx].id} />
                            ))}
                            {game && <Input type="hidden" {...register('gameID')} value={game.id} />}

                            <Box className="app-hanshuang-section">
                                <Text className="app-section-title" mb={3}>精算後スコアとチップ</Text>
                                <Table.ScrollArea className="app-score-table" borderWidth="0">
                                    <Table.Root size="sm" variant="outline" showColumnBorder>
                                        <Table.Header>
                                            <Table.Row>
                                                <Table.ColumnHeader textAlign="center"></Table.ColumnHeader>
                                                {players.map((player) => (
                                                    <Table.ColumnHeader key={player.id} textAlign="center">{player.name}</Table.ColumnHeader>
                                                ))}
                                            </Table.Row>
                                        </Table.Header>
                                        <Table.Body>
                                            <Table.Row>
                                                <Table.Cell textAlign="center" fontWeight="800">スコア</Table.Cell>
                                                {registerName.scores.map((regname, idx) => (
                                                    <Table.Cell key={idx}>
                                                        <Input type="number" placeholder="例: 10000" {...register(regname)} required />
                                                    </Table.Cell>
                                                ))}
                                            </Table.Row>
                                            <Table.Row>
                                                <Table.Cell textAlign="center" fontWeight="800">チップ</Table.Cell>
                                                {registerName.chips.map((regname, idx) => (
                                                    <Table.Cell key={idx}>
                                                        <Input type="number" placeholder="例: 3" {...register(regname)} required />
                                                    </Table.Cell>
                                                ))}
                                            </Table.Row>
                                        </Table.Body>
                                    </Table.Root>
                                </Table.ScrollArea>
                            </Box>

                            <Box display="flex" justifyContent={{ base: 'stretch', sm: 'flex-end' }} mt={5}>
                                <Button className="app-button-primary" w={{ base: '100%', sm: 'auto' }} type="submit">
                                    半荘を登録
                                </Button>
                            </Box>
                        </form>
                    </Tabs.Content>

                    <Tabs.Content value="point">
                        <Box className="app-hanshuang-section">
                            <Text className="app-section-title" mb={3}>素点とチップ</Text>
                            <Table.ScrollArea className="app-score-table" borderWidth="0">
                                <Table.Root size="sm" variant="outline" showColumnBorder>
                                    <Table.Header>
                                        <Table.Row>
                                            <Table.ColumnHeader textAlign="center"></Table.ColumnHeader>
                                            {players.map((player) => (
                                                <Table.ColumnHeader key={player.id} textAlign="center">{player.name}</Table.ColumnHeader>
                                            ))}
                                        </Table.Row>
                                    </Table.Header>
                                    <Table.Body>
                                        <Table.Row>
                                            <Table.Cell textAlign="center" fontWeight="800">素点</Table.Cell>
                                            {scores.map((score, i) => (
                                                <Table.Cell key={i}>
                                                    <Input
                                                        type="number"
                                                        value={score}
                                                        onChange={(e) => {
                                                            setScores(scores.map((value, index) => i === index ? e.target.value : value));
                                                        }}
                                                    />
                                                </Table.Cell>
                                            ))}
                                        </Table.Row>
                                        <Table.Row>
                                            <Table.Cell textAlign="center" fontWeight="800">チップ</Table.Cell>
                                            {chips.map((chip, i) => (
                                                <Table.Cell key={i}>
                                                    <Input
                                                        type="number"
                                                        value={chip}
                                                        onChange={(e) => {
                                                            setChips(chips.map((value, index) => i === index ? e.target.value : value));
                                                        }}
                                                    />
                                                </Table.Cell>
                                            ))}
                                        </Table.Row>
                                        <Table.Row>
                                            <Table.Cell textAlign="center" fontWeight="800">ポイント</Table.Cell>
                                            {players.map((player, i) => (
                                                <Table.Cell key={player.id} textAlign="center">
                                                    <Text
                                                        className={points[i] > 0 ? "app-value-positive" : points[i] < 0 ? "app-value-negative" : "app-value-zero"}
                                                        fontWeight="900"
                                                        aria-label={`${player.name}のポイント`}
                                                    >
                                                        {points[i]}
                                                    </Text>
                                                </Table.Cell>
                                            ))}
                                        </Table.Row>
                                    </Table.Body>
                                </Table.Root>
                            </Table.ScrollArea>

                            {checkScores() ? (
                                <Text className="app-selection-success" role="status" mt={3}>点数の合計は100000点です</Text>
                            ) : (
                                <Text role="alert" mt={3}>4人の素点の合計を100000点にしてください</Text>
                            )}
                        </Box>

                        {players && (
                            <form action={createHanshuangScores}>
                                {registerName.players.map((regname, idx) => (
                                    <Input type="hidden" key={idx} {...register(regname)} value={players[idx].id} />
                                ))}
                                {registerName.scores.map((regname, idx) => (
                                    <Input type="hidden" key={idx} {...register(regname)} value={points[idx]} />
                                ))}
                                {registerName.chips.map((regname, idx) => (
                                    <Input type="hidden" key={idx} {...register(regname)} value={Number(chips[idx])} />
                                ))}
                                {game && <Input type="hidden" {...register('gameID')} value={game.id} />}
                                <Box display="flex" justifyContent={{ base: 'stretch', sm: 'flex-end' }} mt={5}>
                                    <Button className="app-button-primary" w={{ base: '100%', sm: 'auto' }} type="submit" disabled={!checkScores()}>
                                        半荘を登録
                                    </Button>
                                </Box>
                            </form>
                        )}
                    </Tabs.Content>
                </Tabs.Root>
            )}
        </Box>
    )
}