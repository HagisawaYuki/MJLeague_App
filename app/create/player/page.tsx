"use client"
import { Box, Button, Input, Text } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { createPlayer } from "../../api/player";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { searchUserIDByName } from "../../api/user";

export default function Create() {

    const router = useRouter();
    const { data: session, status } = useSession();
    const [userID, setUserID] = useState<string>("");

    const {
        register,
        // formState: { errors },
    } = useForm<{userId: number, name: string}>();

    useEffect(() => {
        const initUserID = async () => {
            if(session && session.user && session.user.name){
                const _userID = await searchUserIDByName(session.user.name);
                setUserID(_userID)
            }
        }
        initUserID();
    }, [router, session]);

    if (status === 'loading') return <Text>Loading...</Text>;
    if (!session) return <Text>ログインしていません</Text>;

    return(
        <Box className="app-page-card app-page-card-narrow">
            <Box className="app-page-heading">
                <Box>
                    <Text className="app-page-eyebrow">NEW PLAYER</Text>
                    <Text as="h1" fontSize="2xl" fontWeight="900">プレイヤーを追加</Text>
                </Box>
            </Box>
            <form action={createPlayer} className="app-form-row">
                <Input type="hidden" {...register('userId')} name="userId" value={userID}></Input>
                <Text fontWeight="800">プレイヤー名</Text>
                <Input
                    width="100%"
                    autoFocus
                    required
                    placeholder="名前を入力"
                    {...register('name')}
                    type="text"
                />
                <Box mt={2}>
                    <Button className="app-button-primary" type="submit">追加</Button>
                </Box>
            </form>
        </Box>
    )
}