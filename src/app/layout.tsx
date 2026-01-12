import type { Metadata } from "next";
import { headers } from "next/headers";
import { ReownProvider } from "@/components/providers/ReownProvider";
import { validateEnv } from "@/lib/env";
import "./globals.css";

// Validate environment on server startup
validateEnv();

export const metadata: Metadata = {
  title: "NFT Staking dApp",
  description: "Multi-chain NFT staking platform supporting EVM and Solana",
  icons: {
    icon: "/favicon.ico",
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headersObj = await headers();
  const cookies = headersObj.get("cookie");

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body className="bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-foreground">
        <ReownProvider cookies={cookies}>
          {children}
        </ReownProvider>
      </body>
    </html>
  );
}
