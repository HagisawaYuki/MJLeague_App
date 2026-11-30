"use client"
import { Box, Button, Checkbox, Input, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { PlayerWithHanshuangScore, searchAllPlayersByUserID } from "../../api/player";
import { useSession } from "next-auth/react";
import { searchUserIDByName } from "../../api/user";
import { Player } from "@prisma/client";
import { createGame } from "../../api/game";


export default function Create() {

    const router = useRouter();
    const { data: session, status } = useSession();
    const [players, setPlayers] = useState<PlayerWithHanshuangScore[]>();
    const [selectedPlayers, setSelectedPlayers] = useState<number[]>();
    const [selectPlayersErrorMessage, setSelectPlayersErrorMessage] = useState<string>("");
    const [isSelectPlayer, setIsSelectPlayer] = useState<boolean>();
    const [userID, setUserID] = useState<string>("");

    const {
        register,
        // formState: { errors },
    } = useForm<{date: Date, isPlayers: number, userId: string}>();
    
    //全playerのデータを取得して、保存
    useEffect(() => {
        const createGameInit = async () => {
            if(session && session.user && session.user.name){
                const _userID = await searchUserIDByName(session.user.name);
                setUserID(_userID)
                //全プレイヤー情報を取得して保存
                const serchedPlayers = await searchAllPlayersByUserID(_userID);
                setPlayers(serchedPlayers);
            }
        }
        createGameInit();
        
    }, [router, session])

    if (status === 'loading') return <Box className="app-state-card"><Text>プレイヤー情報を読み込んでいます...</Text></Box>;
    if (!session) return <Box className="app-state-card" role="alert"><Text>ログインが必要です</Text></Box>;

    const selectedCount = selectedPlayers?.length ?? 0;

    return(
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">NEW GAME</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">ゲームを作成</Text>
                </Box>
            </Box>

            <Box display="grid" gap={5}>
                <Box className="app-create-game-section">
                    <Box className="app-create-game-section-head">
                        <Box>
                            <Text className="app-create-game-step">STEP 1</Text>
                            <Text className="app-section-title">メンバーを選択</Text>
                        </Box>
                        <Text className={selectedCount === 4 ? "app-selection-count app-selection-count-ready" : "app-selection-count"}>
                            {selectedCount} / 4人
                        </Text>
                    </Box>

                    <Box className="app-create-player-grid">
                        {players?.map((player: Player) => {
                            const isSelected = selectedPlayers?.includes(player.id) ?? false;
                            return (
                                <Checkbox.Root
                                    key={player.id}
                                    checked={isSelected}
                                    onCheckedChange={(details) => {
                                        const isChecked = details.checked;
                                        if(isChecked){
                                            setSelectedPlayers(selectedPlayers ? [...selectedPlayers, player.id] : [player.id]);
                                        } else if(selectedPlayers?.includes(player.id)){
                                            setSelectedPlayers(selectedPlayers.filter((selectedPlayer) => selectedPlayer !== player.id));
                                        }
                                        setIsSelectPlayer(false);
                                        setSelectPlayersErrorMessage("");
                                    }}
                                >
                                    <Checkbox.HiddenInput />
                                    <Box className={isSelected ? "app-create-player-choice app-create-player-choice-active" : "app-create-player-choice"}>
                                        <Checkbox.Control />
                                        <Checkbox.Label>
                                            <Text fontWeight="900">{player.name}</Text>
                                        </Checkbox.Label>
                                    </Box>
                                </Checkbox.Root>
                            );
                        })}
                    </Box>

                    {selectPlayersErrorMessage && <Text role="alert" className="app-selection-error">{selectPlayersErrorMessage}</Text>}
                    {isSelectPlayer && <Text role="status" className="app-selection-success">4人のメンバー選択が完了しました</Text>}

                    <Box display="flex" justifyContent={{ base: 'stretch', sm: 'flex-end' }}>
                        <Button
                            className="app-button-primary"
                            w={{ base: '100%', sm: 'auto' }}
                            disabled={selectedCount !== 4}
                            onClick={() => {
                                if(selectedCount === 4 && selectedPlayers){
                                    localStorage.removeItem("players");
                                    localStorage.setItem("players", JSON.stringify(selectedPlayers));
                                    setSelectPlayersErrorMessage("");
                                    setIsSelectPlayer(true);
                                } else {
                                    setSelectPlayersErrorMessage("参加するプレイヤーを4人選択してください。");
                                    setIsSelectPlayer(false);
                                }
                            }}
                        >
                            メンバーを確定
                        </Button>
                    </Box>
                </Box>

                <Box className={isSelectPlayer ? "app-create-game-section" : "app-create-game-section app-create-game-section-disabled"}>
                    <Box>
                        <Text className="app-create-game-step">STEP 2</Text>
                        <Text className="app-section-title">日付を選択</Text>
                    </Box>

                    <form action={createGame}>
                        <Input type="hidden" {...register('isPlayers')} value={isSelectPlayer ? "1" : "0"}></Input>
                        <Input type="hidden" {...register('userId')} value={userID}></Input>
                        <Box className="app-create-game-submit-row">
                            <Box className="app-form-row">
                                <Text fontWeight="800">ゲーム日</Text>
                                <Input
                                    required
                                    {...register('date')}
                                    type="date"
                                    w={{ base: '100%', sm: '280px' }}
                                ></Input>
                            </Box>
                            <Button
                                className="app-button-primary"
                                type="submit"
                                disabled={!isSelectPlayer}
                            >
                                ゲームを作成
                            </Button>
                        </Box>
                    </form>
                </Box>
            </Box>
        </Box>
    )
}