"use client"
import { Box, Button, Input, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { editPlayerName } from "../../api/player";

export default function Home() {
    const router = useRouter();
    const [playerID, setPlayerID] = useState<number>(0);
    const [playerName, setPlayerName] = useState<string>("");
    const [submitting, setSubmitting] = useState(false);
    const {
        register,
    } = useForm<{playerID: number; playerName: string; name: string}>();

    useEffect(() => {
        const init = () => {
            setPlayerID(Number(localStorage.getItem("editPlayerID")));
            const localPlayerName = localStorage.getItem("editPlayerName");
            if(localPlayerName){
                setPlayerName(JSON.parse(localPlayerName));
            }
        };
        init();
    }, [router]);

    return (
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">EDIT PLAYER</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">プレイヤー名を変更</Text>
                </Box>
            </Box>

            <Box className="app-player-edit-section">
                <Box>
                    <Text className="app-edit-score-label">現在の名前</Text>
                    <Text className="app-player-change-name">{playerName || '未取得'}</Text>
                </Box>

                <form
                    action={async (formData) => {
                        setSubmitting(true);
                        try {
                            await editPlayerName(formData);
                        } finally {
                            setSubmitting(false);
                        }
                    }}
                >
                    <Input type="hidden" {...register('playerID')} value={playerID} />
                    <Box className="app-form-row" mt={5}>
                        <Text fontWeight="800">変更後の名前</Text>
                        <Input
                            width="100%"
                            autoFocus
                            placeholder="新しいプレイヤー名を入力"
                            {...register('name', { required: true, minLength: 1 })}
                            type="text"
                        />
                    </Box>
                    <Box display="flex" justifyContent={{ base: 'stretch', sm: 'flex-end' }} mt={5}>
                        <Button
                            className="app-button-primary"
                            w={{ base: '100%', sm: 'auto' }}
                            type="submit"
                            loading={submitting}
                        >
                            {submitting ? '変更中...' : '名前を変更'}
                        </Button>
                    </Box>
                </form>
            </Box>
        </Box>
    );
}
