"use client";

import { useMemo, useCallback } from "react";
import { useReadContract } from "wagmi";
import { useAppKitAccount } from "@reown/appkit/react";
import { useQuery } from "@tanstack/react-query";
import { ERC721_ABI } from "@/lib/abi/NFTStakingABI";
import { NFT_STAKING_ABI } from "@/lib/abi/NFTStakingABI";
import { useWalletState } from "./useWalletState";
import type { NFT } from "@/types";

const MOCK_NFT_ADDRESS = (process.env.NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA ||
  "0x18dE2156306f4579c42f3CE0F65F9bDd8dDA4D20") as `0x${string}`;
const NFT_STAKING_ADDRESS = (process.env
  .NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA ||
  "0xf66E8845d7414b1c3eB3d7D6913ADfFD90faDcAc") as `0x${string}`;

/**
 * Hook to fetch user's NFTs from MockNFT contract
 * Uses memoization and callbacks to prevent unnecessary re-renders
 */
export function useUserNFTs() {
  const walletState = useWalletState();
  const evmAddress = (walletState.address as `0x${string}` | undefined);
  const isEVMConnected = walletState.isConnected && walletState.activeChainType === "evm";

  // Memoize enabled state
  const isEnabled = useMemo(
    () => isEVMConnected && !!evmAddress,
    [isEVMConnected, evmAddress]
  );

  // Get user's NFT balance
  const { data: balance, error: balanceError } = useReadContract({
    address: MOCK_NFT_ADDRESS,
    abi: ERC721_ABI,
    functionName: "balanceOf",
    args: evmAddress ? [evmAddress] : undefined,
    query: {
      enabled: isEnabled,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    },
  });

  // Get staked token IDs from staking contract
  const { data: stakedTokens, error: stakedError } = useReadContract({
    address: NFT_STAKING_ADDRESS,
    abi: NFT_STAKING_ABI,
    functionName: "getStakedTokens",
    args: evmAddress ? [evmAddress, MOCK_NFT_ADDRESS] : undefined,
    query: {
      enabled: isEnabled,
      retry: 2,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000),
    },
  });

  // Memoize stakedSet computation
  const stakedSet = useMemo(() => {
    if (!stakedTokens || !Array.isArray(stakedTokens)) return new Set<number>();
    try {
      return new Set((stakedTokens as bigint[]).map((token) => Number(token)));
    } catch {
      console.error("Error converting staked tokens");
      return new Set<number>();
    }
  }, [stakedTokens]);

  // Memoize NFT generation logic
  const generateMockNFTs = useCallback(() => {
    const userNFTs: NFT[] = [];

    if (!evmAddress || !balance || balance === 0n) {
      return [];
    }

    try {
      const balanceNum = Number(balance);
      const mockTokenIds = Array.from({ length: Math.min(balanceNum, 5) }, (_, i) => i + 1);

      for (const tokenId of mockTokenIds) {
        userNFTs.push({
          tokenId,
          name: `NFT #${tokenId}`,
          image: `https://api.dicebear.com/7.x/pixel-art/svg?seed=nft${tokenId}&scale=80`,
          isStaked: stakedSet.has(tokenId),
        });
      }

      return userNFTs;
    } catch (error) {
      console.error("Error generating mock NFTs:", error);
      return [];
    }
  }, [evmAddress, balance, stakedSet]);

  // Fetch NFT metadata with proper error handling
  const { data: nfts, isLoading, error: queryError } = useQuery({
    queryKey: ["userNFTs", evmAddress, balance?.toString()],
    queryFn: generateMockNFTs,
    enabled: isEnabled && balance !== undefined,
    staleTime: 10000, // 10 seconds
    gcTime: 30000, // 30 seconds (formerly cacheTime)
    retry: 1,
  });

  // Combine errors
  const error = balanceError || stakedError || queryError;

  return useMemo(
    () => ({
      nfts: nfts || [],
      isLoading,
      error: error ? (error instanceof Error ? error.message : "Unknown error") : null,
      balance: balance ? Number(balance) : 0,
      stakedTokenIds: stakedTokens ? (stakedTokens as bigint[]).map((t) => Number(t)) : [],
      isConnected: isEVMConnected,
    }),
    [nfts, isLoading, error, balance, stakedTokens, isEVMConnected]
  );
}

/**
 * Alternative hook to fetch NFT metadata from backend API
 * Use this if you have a backend service that serves metadata
 */
export function useUserNFTsFromAPI() {
  const { address, isConnected } = useAppKitAccount();

  return useQuery({
    queryKey: ["userNFTs", address],
    queryFn: async () => {
      if (!address) return [];

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/nfts?address=${address}`
        );

        if (!response.ok) {
          throw new Error(`Failed to fetch NFTs: ${response.statusText}`);
        }

        return response.json() as Promise<NFT[]>;
      } catch (err) {
        console.error("Error fetching NFTs from API:", err);
        return [];
      }
    },
    enabled: isConnected && !!address,
    refetchInterval: 10000,
  });
}
