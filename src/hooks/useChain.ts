"use client";

import { useAppKitAccount } from "@reown/appkit/react";
import { useAccount } from "wagmi";
import type { ChainType } from "@/types";

/**
 * Hook to determine the current chain type based on connected wallet
 */
export function useChainType(): ChainType | null {
  const { address: evmAddress } = useAppKitAccount({ namespace: "eip155" });
  const { address: solanaAddress } = useAppKitAccount({ namespace: "solana" });

  if (solanaAddress) return "solana";
  if (evmAddress) return "evm";
  return null;
}

/**
 * Hook to check if wallet is connected to a specific chain
 */
export function useIsConnected(chain: ChainType) {
  const { address: evmAddress } = useAppKitAccount({ namespace: "eip155" });
  const { address: solanaAddress } = useAppKitAccount({ namespace: "solana" });

  if (chain === "evm") return !!evmAddress;
  if (chain === "solana") return !!solanaAddress;
  return false;
}

/**
 * Hook to get current connected address for any chain
 */
export function useCurrentAddress() {
  const { address: evmAddress } = useAppKitAccount({ namespace: "eip155" });
  const { address: solanaAddress } = useAppKitAccount({ namespace: "solana" });
  const { address: generalAddress } = useAppKitAccount();

  return {
    evmAddress,
    solanaAddress,
    currentAddress: generalAddress,
  };
}
