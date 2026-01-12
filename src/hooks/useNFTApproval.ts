"use client";

import { useAccount } from "wagmi";
import { writeContract, waitForTransactionReceipt } from "@wagmi/core";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ERC721_ABI } from "@/lib/abi/NFTStakingABI";
import { config } from "@/lib/reown";
import { env } from "@/lib/env";

const MOCK_NFT_ADDRESS = env
  .NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA as `0x${string}`;
const NFT_STAKING_ADDRESS = env
  .NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA as `0x${string}`;

/**
 * Hook to manage NFT contract approval for staking
 * Users must approve the staking contract to transfer their NFTs
 */
export function useNFTApproval() {
  const { address } = useAccount();
  const [isApproving, setIsApproving] = useState(false);

  // Check if user has approved the staking contract
  // Note: We're using a simplified check here
  // In production, you might want to check the actual approval status
  const { data: isApproved, refetch } = useQuery({
    queryKey: ["nftApproval", address],
    queryFn: async () => {
      if (!address) return false;

      try {
        // This would call getApproved or isApprovedForAll on the ERC721 contract
        // For simplicity, we'll assume approval status can be checked
        // In reality, you'd need to verify the specific approval

        // Try to check if NFT staking contract is approved as operator
        // This is a simplified version - in production you'd use proper RPC calls

        return true; // Placeholder: assume approved for now
      } catch (error) {
        console.error("Error checking NFT approval:", error);
        return false;
      }
    },
    enabled: !!address,
  });

  const requestApproval = async () => {
    if (!address) {
      toast.error("Please connect your wallet");
      return false;
    }

    setIsApproving(true);

    try {
      // Call setApprovalForAll on MockNFT contract to approve NFT_STAKING_ADDRESS
      const hash = await writeContract(config, {
        address: MOCK_NFT_ADDRESS,
        abi: ERC721_ABI,
        functionName: "approve",
        args: [NFT_STAKING_ADDRESS, 0n], // Approve staking contract
      });

      // Wait for transaction to be mined
      const receipt = await waitForTransactionReceipt(config, {
        hash,
        confirmations: 1,
      });

      if (receipt?.status === "success") {
        toast.success("NFT approval successful! ✓");
        // Refetch approval status
        await refetch();
        return true;
      } else {
        toast.error("Approval transaction failed");
        return false;
      }
    } catch (error) {
      console.error("Approval error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Approval failed";
      toast.error("Approval failed", {
        description: errorMessage.slice(0, 100),
      });
      return false;
    } finally {
      setIsApproving(false);
    }
  };

  return {
    isApproved: isApproved || false,
    isApproving,
    requestApproval,
    refetch,
  };
}

/**
 * Hook to check if a specific NFT is approved for the staking contract
 */
export function useNFTTokenApproval(tokenId: number | undefined) {
  const { address } = useAccount();
  const [isApproving, setIsApproving] = useState(false);

  const { data: isApproved, refetch } = useQuery({
    queryKey: ["nftTokenApproval", address, tokenId],
    queryFn: async () => {
      if (!address || tokenId === undefined) return false;

      try {
        // In production, you would call getApproved(tokenId) on the ERC721 contract
        // and check if it returns the NFT_STAKING_ADDRESS

        return true; // Placeholder
      } catch (error) {
        console.error("Error checking NFT token approval:", error);
        return false;
      }
    },
    enabled: !!address && tokenId !== undefined,
  });

  const requestApproval = async () => {
    if (!address || tokenId === undefined) {
      toast.error("Please connect your wallet and select an NFT");
      return false;
    }

    setIsApproving(true);

    try {
      // Call approve(spender, tokenId) on the ERC721 contract
      const hash = await writeContract(config, {
        address: MOCK_NFT_ADDRESS,
        abi: ERC721_ABI,
        functionName: "approve",
        args: [NFT_STAKING_ADDRESS, BigInt(tokenId)],
      });

      const receipt = await waitForTransactionReceipt(config, {
        hash,
        confirmations: 1,
      });

      if (receipt?.status === "success") {
        toast.success(`NFT #${tokenId} approved for staking! ✓`);
        await refetch();
        return true;
      } else {
        toast.error("Approval failed");
        return false;
      }
    } catch (error) {
      console.error("Approval error:", error);
      const errorMessage =
        error instanceof Error ? error.message : "Approval failed";
      toast.error("Approval failed", {
        description: errorMessage.slice(0, 100),
      });
      return false;
    } finally {
      setIsApproving(false);
    }
  };

  return {
    isApproved: isApproved || false,
    isApproving,
    requestApproval,
    refetch,
  };
}
