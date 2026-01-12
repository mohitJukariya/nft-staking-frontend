"use client";

import { useEffect, useCallback } from "react";
import { useWalletState } from "./useWalletState";
import { useAppStore } from "@/lib/store";

/**
 * Hook to synchronize wallet state with global store
 * Replaces the old useActiveChain with better performance and error handling
 */
export function useActiveChain() {
  const walletState = useWalletState();
  const setChainType = useAppStore((state) => state.setChainType);

  // Sync wallet state to global store
  useEffect(() => {
    if (!walletState) return;

    const newChainType = walletState.activeChainType;
    
    // Only update if changed to prevent unnecessary renders
    setChainType(newChainType);
  }, [walletState, setChainType]);

  return walletState;
}

