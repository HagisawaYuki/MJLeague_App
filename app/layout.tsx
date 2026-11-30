import { Suspense } from "react";
import Header from "../components/Header";
import { Provider } from "../components/ui/provider";
import { Providers } from "./Providers";
import "./globals.css";


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body>
        <Suspense>
          <Providers>
            <Provider>
              <Header />
              <main className="app-main">{children}</main>
            </Provider>
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}
