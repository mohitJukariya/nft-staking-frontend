"use client";

import { useEffect, useState } from "react";
import {
  solanaDevnet,
  sepolia,
} from "@reown/appkit/networks";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { createAppKit } from "@reown/appkit/react";
import { SolanaAdapter } from "@reown/appkit-adapter-solana/react";
import { cookieToInitialState, WagmiProvider, type Config } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";

import { wagmiAdapter, config, metadata, projectId } from "@/lib/reown";

// Initialize React Query
const queryClient = new QueryClient();

// Define networks
const networks = [solanaDevnet, sepolia] as [
  AppKitNetwork,
  ...AppKitNetwork[],
];

// Create Solana Adapter
const solanaWeb3JsAdapter = new SolanaAdapter({});

// Initialize AppKit only once
let appKitInitialized = false;
const initAppKit = () => {
  if (!appKitInitialized) {
    try {
      createAppKit({
        adapters: [solanaWeb3JsAdapter, wagmiAdapter],
        projectId,
        networks,
        metadata,
        themeMode: "dark",
        features: {
          analytics: true,
        },
        themeVariables: {
          "--w3m-accent": "#7c3aed",
          "--w3m-border-radius-master": "8px",
        },
      });
      appKitInitialized = true;
    } catch (error) {
      console.warn("AppKit initialization warning (may be expected):", error);
    }
  }
};

interface ReownProviderProps {
  children: React.ReactNode;
  cookies: string | null;
}

export function ReownProvider({ children, cookies }: ReownProviderProps) {
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    initAppKit();
    setInitialized(true);
  }, []);

  const initialState = cookieToInitialState(
    wagmiAdapter.wagmiConfig as Config,
    cookies,
  );

  return (
    <QueryClientProvider client={queryClient}>
      <WagmiProvider initialState={initialState} config={config}>
        {initialized && children}
        <Toaster position="top-right" />
      </WagmiProvider>
    </QueryClientProvider>
  );
}
