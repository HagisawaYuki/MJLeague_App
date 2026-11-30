'use client';

import { useSession, signOut } from 'next-auth/react';
import { Button, Flex, Menu, Portal, Text, Link } from '@chakra-ui/react';
import { useRouter } from 'next/navigation';

export default function Header() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const menus = [
    { text: 'プレイヤー追加', href: '/create/player' },
    { text: 'ゲーム作成', href: '/create/game' },
    { text: '点数表', href: '/mjscore' },
    { text: 'スコア計算', href: '/calscore' },
    { text: '符計算', href: '/calhu' },
    { text: 'スコア検索', href: '/searchscore' },
    { text: 'マニュアル', href: '/manual' },
  ];

  return (
    <header className="app-header">
      <Flex className="app-header-inner" justify="space-between" align="center">
        <Link href="/home" className="app-brand" aria-label="MJLeague ホーム">
          <span className="app-brand-mark">MJ</span>
          <span>MJLeague</span>
        </Link>

        {status === 'loading' ? (
          <Text className="header-status">読込中</Text>
        ) : session ? (
          <Flex align="center" gap={2}>
            <Link href="/home" className="desktop-nav-link">ホーム</Link>
            <Menu.Root positioning={{ placement: 'bottom-end' }}>
              <Menu.Trigger asChild>
                <Button className="header-menu-button" variant="outline" size="sm">
                  メニュー
                </Button>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content className="app-menu-content">
                    {menus.map((menu) => (
                      <Menu.Item key={menu.href} value={menu.href} asChild>
                        <Link href={menu.href}>{menu.text}</Link>
                      </Menu.Item>
                    ))}
                    <Menu.Separator />
                    <Menu.Item
                      value="signout"
                      onSelect={() => {
                        router.push('/');
                        void signOut({ redirect: false });
                      }}
                    >
                      ログアウト
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </Flex>
        ) : (
          <Flex align="center" gap={2}>
            <Link href="/login" className="header-login-link">ログイン</Link>
            <Link href="/signup"><Button size="sm" className="header-primary-button">新規登録</Button></Link>
          </Flex>
        )}
      </Flex>
    </header>
  );
}
