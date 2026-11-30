"use client"
import { Box, Button, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlayerWithHanshuangScore, searchPlayerByID } from "../../api/player";
import { GameWithHanshuangsAndScores, searchGamesByUserID } from "../../api/game";
import { useSession } from "next-auth/react";
import { searchUserIDByName } from "../../api/user";
import { HanshuangScore } from "@prisma/client";

const dataTableHeader1 = [
  {name: "総合ポイント"},
  {name: "総ポイント数"},
  {name: "総チップ数"},
  {name: "参加半荘数"},
];

const dataTableHeader2 = [
  {name: "1着率"},
  {name: "2着率"},
  {name: "3着率"},
  {name: "4着率"},
  {name: "飛び率"}
];

type DataTable = {
  totalPoint: number;
  pointCount: number;
  chipCount: number;
  gameConut: number;
  firstPer: number;
  secondPer: number;
  thirdPer: number;
  fourthPer: number;
  minusPer: number;
}

const rate = 50;
const uma = [-20, -10, 10, 20];

export default function Home() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [playerName, setPlayerName] = useState<string>();
  const [dataTable, setDataTable] = useState<DataTable>();
  const createDataTable = (games: GameWithHanshuangsAndScores[], player: PlayerWithHanshuangScore) => {
    let pointCount = 0;
    let chipCount = 0;
    player.scores.forEach((score) => {
      pointCount += score.score;
      chipCount += score.chip;
    })
    //参加試合数を計算
    let gameCount = 0;
    for(const game of games){
      for(const hanshuang of game.hanshuangs){
        for(const score of hanshuang.scores){
          if(score.playerId === player.id){
            gameCount += 1;
            break;
          }
        }
      }
    }
    //配列に1,2,3,4位数を格納
    const _rankCount: number[] = [0,0,0,0];
    let minusPointCount: number = 0;
    for(const game of games){
      for(const hanshuang of game.hanshuangs){
        if(hanshuang.scores.some(score => score.playerId === player.id)){
          const scores: HanshuangScore[] = [];
          for(const score of hanshuang.scores){
            scores.push(score);
          }
          scores.sort((a, b) => b.score - a.score);
          scores.forEach((score, idx) => {
            if(score.playerId === player.id){
              _rankCount[idx] += 1;
              if(idx !== 0){
                const _score = (score.score / rate) + uma[idx] + 30;
                if(_score < 0){
                  minusPointCount += 1;
                }
              }
            }
          })
        }
      }
    }
    const rankCount = gameCount === 0
      ? [0, 0, 0, 0]
      : _rankCount.map(count => Math.round(count / gameCount * 100 * 100) / 100);
    const minusPointPer = gameCount === 0
      ? 0
      : Math.round(minusPointCount / gameCount * 100 * 100) / 100;
    const _dataTable: DataTable = {
      totalPoint: pointCount + chipCount * 100,
      pointCount: pointCount,
      chipCount: chipCount,
      gameConut: gameCount,
      firstPer: rankCount[0],
      secondPer: rankCount[1],
      thirdPer: rankCount[2],
      fourthPer: rankCount[3],
      minusPer: minusPointPer
    }
    setDataTable(_dataTable);
  }
  useEffect(() => {
    const init = async () => {
      if(session && session.user && session.user.name){
        //ローカルストレージからプレイヤーID・nameを取り出す。
        const _playerName = localStorage.getItem("editPlayerName");
        const _playerID = Number(localStorage.getItem("editPlayerID"));
        if(_playerName) setPlayerName(JSON.parse(_playerName));
        //playerIDからPlayer情報を取り出す。
        const _player = await searchPlayerByID(_playerID);
        const _userID = await searchUserIDByName(session.user.name);
        const _game = await searchGamesByUserID(_userID);
        createDataTable(_game, _player);
      }
    }
    init();
  },[router, session]);

  if (status === 'loading') return <Box className="app-state-card"><Text>データを読み込んでいます...</Text></Box>;
  if (!session) return <Box className="app-state-card" role="alert"><Text>ログインが必要です</Text></Box>;

  const summaryItems = [
    { label: dataTableHeader1[0].name, value: dataTable?.totalPoint ?? '-', unit: 'pt' },
    { label: dataTableHeader1[1].name, value: dataTable?.pointCount ?? '-', unit: 'pt' },
    { label: dataTableHeader1[2].name, value: dataTable?.chipCount ?? '-', unit: '枚' },
    { label: dataTableHeader1[3].name, value: dataTable?.gameConut ?? '-', unit: '回' },
  ];

  const rankItems = [
    { label: dataTableHeader2[0].name, value: dataTable?.firstPer ?? '-' },
    { label: dataTableHeader2[1].name, value: dataTable?.secondPer ?? '-' },
    { label: dataTableHeader2[2].name, value: dataTable?.thirdPer ?? '-' },
    { label: dataTableHeader2[3].name, value: dataTable?.fourthPer ?? '-' },
    { label: dataTableHeader2[4].name, value: dataTable?.minusPer ?? '-' },
  ];

  return (
    <Box className="app-page-card">
      <Box className="app-page-heading app-player-heading">
        <Box>
          <Text className="app-page-eyebrow">PLAYER DATA</Text>
          <Text as="h1" fontSize="2xl" fontWeight="900">{playerName ? `${playerName}の成績` : 'プレイヤー成績'}</Text>
        </Box>
        <Button className="app-button-secondary" onClick={() => router.push("/edit/player")}>名前を変更</Button>
      </Box>

      {!dataTable ? (
        <Box className="app-state-card"><Text>成績データを集計しています...</Text></Box>
      ) : (
        <Box display="grid" gap={6}>
          <Box>
            <Text className="app-section-title" mb={3}>基本成績</Text>
            <Box className="app-metric-grid">
              {summaryItems.map((item) => (
                <Box className="app-metric-card" key={item.label}>
                  <Text className="app-metric-label">{item.label}</Text>
                  <Text className="app-metric-value">{item.value}<Text as="span" className="app-metric-unit">{item.unit}</Text></Text>
                </Box>
              ))}
            </Box>
          </Box>

          <Box>
            <Text className="app-section-title" mb={3}>着順・着抜け率</Text>
            <Box className="app-metric-grid app-metric-grid-five">
              {rankItems.map((item) => (
                <Box className="app-metric-card" key={item.label}>
                  <Text className="app-metric-label">{item.label}</Text>
                  <Text className="app-metric-value">{item.value}<Text as="span" className="app-metric-unit">%</Text></Text>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
}
