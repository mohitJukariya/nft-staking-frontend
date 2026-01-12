"use client";

import { useMemo } from "react";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAppStore } from "@/lib/store";

/**
 * Custom hook to manage wallet state
 * Consolidates wallet state and provides it in a memoized form
 */
export function useWalletState() {
  // Get wallet account from AppKit
  const account = useAppKitAccount();
  const chainType = useAppStore((state) => state.chainType);

  // Memoize return object to prevent unnecessary re-renders
  const walletState = useMemo(
    () => ({
      isConnected: account.isConnected,
      address: account.address,
      activeChainType: chainType,
    }),
    [account.isConnected, account.address, chainType]
  );

  return walletState;
}
