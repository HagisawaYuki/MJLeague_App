"use client"

import { Box, Button, Checkbox, Table, Text } from "@chakra-ui/react";
import { deleteHanshuang, HanshuangWithHanshuangScore } from "../../api/hanshuang";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { searchGameByID } from "../../api/game";
import { PlayerWithHanshuangScore, searchPlayerByID } from "../../api/player";

type HanshuangsTable = {
    name: string;
    scores: {
      scoreID: number;
      score: number;
      chip: number;
      hanshuangID: number;
    }[];
}[];

export default function Home() {
    const router = useRouter();
    const [hanshuangsTable, setHanshuangsTable] = useState<HanshuangsTable>();
    const [t_hanshuangsTable, setT_HanshuangsTable] = useState<{scoreID: number, score: number, chip: number, hanshuangID: number}[][]>();
    const [sumScores, setSumScores] = useState<{name: string; sumScore: number; chip: number}[]>();
    const [isDelete, setIsDelete] = useState<boolean>(false);
    const [deletingHanshuangsID, setDeletingHanshuangsID] = useState<number[]>();

    //ゲーム削除関数
      const deleteHanshuangButton = () => {
        if(deletingHanshuangsID){
          deleteHanshuang(deletingHanshuangsID);
        }
      }

    //各プレイヤーの通算を計算する関数
    const calSum = (_hanshuangsTable: HanshuangsTable) => {
        const _sumScores: {name: string; sumScore: number, chip: number}[] = [];
        for(const playerTable of _hanshuangsTable){
        let sum = 0;
        let chip = 0;
        for(const score of playerTable.scores){
            sum = sum + score.score;
            chip = chip + score.chip;
        }
        _sumScores.push({name: playerTable.name, sumScore: sum, chip: chip});
        }
        setSumScores(_sumScores);
    }

    //Hanshuang情報からプレイヤーごとにテーブル形式で配列にまとめる関数
    const createHanshuangTable = (hanshuangs: HanshuangWithHanshuangScore[], players: PlayerWithHanshuangScore[]) => {
        //playerごとにループ
        return players.map(player => {
            //1playerの全スコアの配列
            const scores: {scoreID: number; score: number, chip: number, hanshuangID: number}[] = [];
            //gameごとにループ
            for (const hanshuang of hanshuangs) {
                // 1つのゲームに含まれるすべての半荘
                const scoreEntry = hanshuang.scores.find(score => score.playerId === player.id);
                if (scoreEntry) {
                scores.push({scoreID: scoreEntry.id, score: scoreEntry.score, chip: scoreEntry.chip, hanshuangID: scoreEntry.hanshuangId});
                }
            }
            return {
                name: player.name,
                scores,
            };
        });
    }

    const onSubmit = (hanshuangScoreID: number, score: number, chip: number) => {
        localStorage.setItem("scoreID", JSON.stringify(hanshuangScoreID));
        localStorage.setItem("score", JSON.stringify(score));
        localStorage.setItem("chip", JSON.stringify(chip));
        router.push("/edit/game/score");
    }

    useEffect(() => {
        const homeGameInit = async () => {
            
            //ローカルストレージからgameID取得
            const gameID = Number(localStorage.getItem("gameID"));
            //gameIDからgame情報を取得
            const _game = await searchGameByID(gameID);
            // if(_game)setGame(_game);
            //gameから半荘データを取得
            if(_game){
                const _hanshuangs = _game.hanshuangs.map(hanshuang => hanshuang);
                if(_hanshuangs && _hanshuangs.length > 0){
                    //gameIDから4プレイヤーIDを検索
                    const _playersID = _hanshuangs && _hanshuangs[0].scores.map(score => score.playerId);
                    //4playerIDから4player情報を取得
                    const _players = [];
                    if(_playersID){
                        for(const playerID of _playersID){
                            const _player = await searchPlayerByID(playerID);
                            if(_player){
                                _players.push(_player)
                            }
                        }
                    }
            
                    const _hanshuangsTable = createHanshuangTable(_hanshuangs, _players);
                    setHanshuangsTable(_hanshuangsTable);
                    
                    //scoresの長さを計算（ゲーム数）
                    const numRows = _hanshuangsTable[0]?.scores.length || 0;
                    // 縦横反転して保存
                    const transposed = Array.from({ length: numRows }, (_, rowIndex) =>
                        _hanshuangsTable.map(player => player.scores[rowIndex] ?? '')
                    );
                    setT_HanshuangsTable(transposed);
                    //各プレイヤーの通算を計算する
                    calSum(_hanshuangsTable);
                    //4プレイヤーのidをローカルストレージに保存
                    localStorage.setItem("players", JSON.stringify(_playersID));
                }     
            }
        }
        homeGameInit();
    },[router]);
  
    return (
        <Box className="app-page-card">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">GAME DETAIL</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">半荘一覧</Text>
                </Box>
            </Box>

            <Box className="app-toolbar">
                <Box className="app-toolbar-row">
                    <Button
                        className="app-button-primary"
                        onClick={() => router.push("/create/hanshuang")}
                    >
                        半荘を追加
                    </Button>
                    <Button
                        className="app-button-secondary"
                        onClick={() => router.push("/edit/game/player")}
                    >
                        プレイヤーを変更
                    </Button>
                    <Button
                        className="app-button-secondary"
                        onClick={() => setIsDelete((current) => !current)}
                    >
                        半荘削除
                    </Button>
                    {isDelete && (
                        <Button className="app-button-danger" onClick={deleteHanshuangButton}>
                            削除
                        </Button>
                    )}
                </Box>
            </Box>

            {!hanshuangsTable || !t_hanshuangsTable ? (
                <Box className="app-state-card"><Text>半荘データを読み込んでいます...</Text></Box>
            ) : (
                <Table.ScrollArea className="app-game-table" borderWidth="0">
                    <Table.Root size="sm" variant="outline" showColumnBorder>
                        <Table.Header>
                            <Table.Row>
                                <Table.ColumnHeader textAlign="center">半荘</Table.ColumnHeader>
                                {hanshuangsTable.map((player, idx) => (
                                    <Table.ColumnHeader key={idx} textAlign="center">
                                        <Text fontWeight="900">{player.name}</Text>
                                    </Table.ColumnHeader>
                                ))}
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {t_hanshuangsTable.map((row, rowIndex) => (
                                <Table.Row key={rowIndex}>
                                    <Table.Cell textAlign="center">
                                        <Box display="flex" alignItems="center" justifyContent="center" gap={2}>
                                            {isDelete && (
                                                <Checkbox.Root
                                                    variant="subtle"
                                                    onCheckedChange={(details) => {
                                                        const isChecked = details.checked;
                                                        if(isChecked){
                                                            if(deletingHanshuangsID){
                                                                setDeletingHanshuangsID([...deletingHanshuangsID, row[0].hanshuangID]);
                                                            } else {
                                                                setDeletingHanshuangsID([row[0].hanshuangID]);
                                                            }
                                                        } else if(deletingHanshuangsID?.includes(row[0].hanshuangID)){
                                                            setDeletingHanshuangsID(deletingHanshuangsID.filter((id) => id !== row[0].hanshuangID));
                                                        }
                                                    }}
                                                >
                                                    <Checkbox.HiddenInput />
                                                    <Checkbox.Control />
                                                    <Checkbox.Label />
                                                </Checkbox.Root>
                                            )}
                                            <Text className="app-hanshuang-number">第{rowIndex + 1}戦</Text>
                                        </Box>
                                    </Table.Cell>
                                    {row.map((score, colIndex) => (
                                        <Table.Cell
                                            key={colIndex}
                                            textAlign="center"
                                            cursor="pointer"
                                            onClick={() => onSubmit(score.scoreID, score.score, score.chip)}
                                        >
                                            <Box className="app-game-score-stack">
                                                <Text className={score.score > 0 ? "app-value-positive" : score.score < 0 ? "app-value-negative" : "app-value-zero"}>
                                                    {score.score === 0 ? "0pt" : `${score.score > 0 ? "+" : ""}${score.score/50}pt`}
                                                </Text>
                                                <Text className={score.score > 0 ? "app-score-positive" : score.score < 0 ? "app-score-negative" : "app-score-zero"}>
                                                    {score.score === 0 ? "0pt" : `${score.score > 0 ? "+" : ""}${score.score}pt`}
                                                </Text>
                                            </Box>
                                        </Table.Cell>
                                    ))}
                                </Table.Row>
                            ))}

                            <Table.Row className="app-hanshuang-chip-row">
                                <Table.Cell textAlign="center">
                                    <Text fontWeight="900">チップ数</Text>
                                </Table.Cell>
                                {t_hanshuangsTable[t_hanshuangsTable.length - 1].map((score, colIndex) => (
                                    <Table.Cell key={colIndex} textAlign="center">
                                        <Text className={score.chip > 0 ? "app-value-positive" : score.chip < 0 ? "app-value-negative" : "app-value-zero"}>
                                            {score.chip === 0 ? "0枚" : `${score.chip > 0 ? "+" : ""}${score.chip}枚`}
                                        </Text>
                                    </Table.Cell>
                                ))}
                            </Table.Row>

                            <Table.Row className="app-hanshuang-total-row">
                                <Table.Cell textAlign="center">
                                    <Text fontWeight="900">合計値</Text>
                                </Table.Cell>
                                {sumScores?.map((score, colIndex) => (
                                    <Table.Cell key={colIndex} textAlign="center">
                                        <Box className="app-game-score-stack">
                                            <Text className={score.sumScore > 0 ? "app-value-positive" : score.sumScore < 0 ? "app-value-negative" : "app-value-zero"}>
                                                {score.sumScore === 0 ? "0pt" : `${score.sumScore > 0 ? "+" : ""}${score.sumScore/50}pt`}
                                            </Text>
                                            <Text className={score.chip > 0 ? "app-score-positive" : score.chip < 0 ? "app-score-negative" : "app-score-zero"}>
                                                {score.chip === 0 ? "0枚" : `${score.chip > 0 ? "+" : ""}${score.chip}枚`}
                                            </Text>
                                            <Text className={score.sumScore + score.chip*100 > 0 ? "app-value-positive" : score.sumScore + score.chip*100 < 0 ? "app-value-negative" : "app-value-zero"}>
                                                {score.sumScore + score.chip*100 === 0 ? "0pt" : `${score.sumScore + score.chip*100 > 0 ? "+" : ""}${score.sumScore + score.chip*100}pt`}
                                            </Text>
                                        </Box>
                                    </Table.Cell>
                                ))}
                            </Table.Row>
                        </Table.Body>
                    </Table.Root>
                </Table.ScrollArea>
            )}
        </Box>
    );
}
