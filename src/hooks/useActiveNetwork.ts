"use client";

import { useEffect, useState } from "react";
import { useAccount } from "wagmi";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAppStore } from "@/lib/store";
import type { ChainType } from "@/types";

/**
 * Hook to sync the actual connected network with app store
 * Handles discrepancies between Wagmi (EVM) and Solana adapters
 */
export function useActiveNetwork() {
  const wagmiAccount = useAccount();
  const appKitAccount = useAppKitAccount();
  const { chainType, setChainType } = useAppStore();
  const [actualChain, setActualChain] = useState<ChainType | null>(null);

  useEffect(() => {
    // Determine which chain is actually connected based on wallet info
    let detectedChain: ChainType | null = null;

    // Check if Wagmi (EVM) account is connected
    if (wagmiAccount.isConnected && wagmiAccount.address) {
      detectedChain = "evm";
    }
    // Check if Solana account is connected
    else if (appKitAccount.address && appKitAccount.address.length > 40) {
      // Solana addresses are typically 44 characters
      detectedChain = "solana";
    }

    setActualChain(detectedChain);

    // If detected chain doesn't match store, log the discrepancy
    if (detectedChain && detectedChain !== chainType) {
      console.warn(
        `Chain mismatch: Store has ${chainType}, but wallet is connected to ${detectedChain}`
      );
    }
  }, [wagmiAccount.isConnected, wagmiAccount.address, appKitAccount.address, chainType]);

  return {
    actualChain,
    storedChain: chainType,
    isEVMConnected: wagmiAccount.isConnected,
    isSolanaConnected: !!appKitAccount.address,
    evmAddress: wagmiAccount.address,
    solanaAddress: appKitAccount.address,
  };
}
