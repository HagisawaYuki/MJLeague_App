"use client"
import { Box, Button, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PlayerWithHanshuangScore, searchAllPlayersByUserID, searchPlayerByID } from "../../../api/player";
import { editHanshuangScorePlayer } from "../../../api/hanshuang_score";
import { useSession } from "next-auth/react";
import { searchUserIDByName } from "../../../api/user";

export default function Home() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [gamePlayers, setGamePlayers] = useState<PlayerWithHanshuangScore[]>();
    const [allPlayers, setAllPlayers] = useState<PlayerWithHanshuangScore[]>();
    const [beforePlayer, setBeforePlayer] = useState<PlayerWithHanshuangScore>();
    const [afterPlayer, setAfterPlayer] = useState<PlayerWithHanshuangScore>();

    const onSubmit = () => {
        //プレイヤーを変更
        if(gamePlayers && afterPlayer){
            for(const player of gamePlayers){
                if(player.id === beforePlayer?.id){
                    for(const score of player.scores){
                        editHanshuangScorePlayer(afterPlayer?.id, score);
                    }
                }
            }
            router.push("/home/game");
        }
    }
    useEffect(() => {
        const editGamePlayerInit = async () => {
            if(session && session.user && session.user.name){
                //全player情報を取得
                const _userID = await searchUserIDByName(session.user.name);
                const _players: PlayerWithHanshuangScore[] = await searchAllPlayersByUserID(_userID);
                

                //localStorageから試合するプレイヤーのidを取り出す
                const local_players =  localStorage.getItem("players");
                //試合参加player情報をplayerIDから取得し、保存
                if(local_players){
                    const _playersID: number[] = JSON.parse(local_players);
                    // setGamePlayersID(_playersID);
                    const searchedPlayer1 = await searchPlayerByID(_playersID[0]);
                    const searchedPlayer2 = await searchPlayerByID(_playersID[1]);
                    const searchedPlayer3 = await searchPlayerByID(_playersID[2]);
                    const searchedPlayer4 = await searchPlayerByID(_playersID[3]);
                    if(searchedPlayer1 && searchedPlayer2 && searchedPlayer3 && searchedPlayer4){
                        setGamePlayers([searchedPlayer1, searchedPlayer2, searchedPlayer3, searchedPlayer4]);
                    }
                    setAllPlayers(_players.filter((player) => !_playersID.includes(player.id)));
                    
                }
            }
            
        }
        editGamePlayerInit();
    },[router, session]);

    if (status === 'loading') return <Box className="app-state-card"><Text>プレイヤー情報を読み込んでいます...</Text></Box>;
    if (!session) return <Box className="app-state-card" role="alert"><Text>ログインが必要です</Text></Box>;

    const canSubmit = Boolean(beforePlayer && afterPlayer);

    return (
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">EDIT PLAYER</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">プレイヤーを変更</Text>
                </Box>
            </Box>

            <Box display="grid" gap={5}>
                <Box className="app-player-edit-section">
                    <Box>
                        <Text className="app-section-title">変更するプレイヤー</Text>
                        <Text className="app-muted" fontSize="sm">現在のゲームに参加しているプレイヤーから選択</Text>
                    </Box>
                    <Box className="app-player-choice-grid">
                        {gamePlayers?.map((player) => (
                            <Button
                                key={player.id}
                                className={beforePlayer?.id === player.id ? "app-player-choice-button app-player-choice-button-active" : "app-player-choice-button"}
                                onClick={() => setBeforePlayer(player)}
                            >
                                {player.name}
                            </Button>
                        ))}
                    </Box>
                </Box>

                <Box className="app-player-edit-section">
                    <Box>
                        <Text className="app-section-title">変更後のプレイヤー</Text>
                        <Text className="app-muted" fontSize="sm">代わりに参加させるプレイヤーを選択</Text>
                    </Box>
                    <Box className="app-player-choice-grid">
                        {allPlayers?.map((player) => (
                            <Button
                                key={player.id}
                                className={afterPlayer?.id === player.id ? "app-player-choice-button app-player-choice-button-active" : "app-player-choice-button"}
                                onClick={() => setAfterPlayer(player)}
                            >
                                {player.name}
                            </Button>
                        ))}
                    </Box>
                </Box>

                <Box className="app-player-change-summary">
                    <Box>
                        <Text className="app-edit-score-label">変更前</Text>
                        <Text className="app-player-change-name">{beforePlayer?.name ?? '未選択'}</Text>
                    </Box>
                    <Text className="app-player-change-arrow">→</Text>
                    <Box>
                        <Text className="app-edit-score-label">変更後</Text>
                        <Text className="app-player-change-name">{afterPlayer?.name ?? '未選択'}</Text>
                    </Box>
                </Box>

                <Box display="flex" justifyContent={{ base: 'stretch', sm: 'flex-end' }}>
                    <Button
                        className="app-button-primary"
                        w={{ base: '100%', sm: 'auto' }}
                        disabled={!canSubmit}
                        onClick={onSubmit}
                    >
                        変更を確定
                    </Button>
                </Box>
            </Box>
        </Box>
    );
}
