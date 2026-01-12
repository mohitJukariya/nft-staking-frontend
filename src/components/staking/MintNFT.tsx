"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { writeContract, waitForTransactionReceipt } from "@wagmi/core";
import { Gift } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { config } from "@/lib/reown";
import { NFT_STAKING_ABI, ERC721_ABI } from "@/lib/abi/NFTStakingABI";
import { useAppStore } from "@/lib/store";
import { useUserNFTs } from "@/hooks/useUserNFTs";
import { env } from "@/lib/env";

const MOCK_NFT_ADDRESS = env
  .NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA as `0x${string}`;
const SEPOLIA_EXPLORER = "https://sepolia.etherscan.io";

// MockNFT contract likely has a mint function or similar
// This assumes a simple mint() function that costs no gas and returns a token ID
const MOCK_NFT_ABI = [
  {
    inputs: [],
    name: "mint",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "to", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;

/**
 * Component to mint test NFTs for staking
 * Users need NFTs before they can stake them
 */
export function MintNFT() {
  const { address, isConnected } = useAccount();
  const { balance, isLoading: nftsLoading, nfts } = useUserNFTs();
  const [isMinting, setIsMinting] = useState(false);
  const [recentMints, setRecentMints] = useState<
    { tokenId: number; txHash: string; timestamp: number }[]
  >([]);
  const addActivityLog = useAppStore((state) => state.addActivityLog);

  // Guard: don't render if not connected
  if (!address || !isConnected) {
    return null;
  }

  const handleMint = async () => {
    if (!address) {
      toast.error("Please connect your wallet");
      return;
    }

    setIsMinting(true);
    const logId = Math.random().toString();

    try {
      addActivityLog({
        id: logId,
        action: "Minting test NFT",
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
      });

      // Call the mint function on MockNFT contract
      const hash = await writeContract(config, {
        address: MOCK_NFT_ADDRESS,
        abi: MOCK_NFT_ABI,
        functionName: "mint",
        args: [],
      });

      // Wait for transaction receipt
      const receipt = await waitForTransactionReceipt(config, {
        hash,
        confirmations: 1,
      });

      if (receipt?.status === "success") {
        // Extract token ID from events (if available)
        // For now, we'll just show the transaction
        const newMint = {
          tokenId: balance + 1, // Estimate next token ID
          txHash: hash,
          timestamp: Math.floor(Date.now() / 1000),
        };

        setRecentMints((prev) => [newMint, ...prev.slice(0, 4)]);

        addActivityLog({
          id: logId,
          action: "Successfully minted NFT",
          timestamp: Math.floor(Date.now() / 1000),
          status: "success",
          details: hash,
        });

        toast.success("NFT minted successfully! 🎉", {
          description: `Transaction: ${hash.slice(0, 10)}...`,
        });
      } else {
        throw new Error("Mint transaction failed");
      }
    } catch (error) {
      console.error("Mint error:", error);

      addActivityLog({
        id: logId,
        action: "Failed to mint NFT",
        timestamp: Math.floor(Date.now() / 1000),
        status: "error",
        details: error instanceof Error ? error.message : "Unknown error",
      });

      const errorMessage =
        error instanceof Error ? error.message : "Failed to mint NFT";
      toast.error("Mint failed", {
        description: errorMessage.slice(0, 100),
      });
    } finally {
      setIsMinting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Mint Card */}
      <Card className="overflow-hidden border-2 border-violet-200 bg-gradient-to-br from-violet-50 to-pink-50 dark:border-violet-900/30 dark:from-violet-900/20 dark:to-pink-900/20">
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="rounded-lg bg-violet-100 p-2 dark:bg-violet-900/30">
              <Gift className="h-6 w-6 text-violet-600 dark:text-violet-400" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 dark:text-white">
                Mint Test NFTs
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Create NFTs to stake and earn rewards
              </p>
            </div>
          </div>

          {/* Balance Info */}
          <div className="mb-4 rounded-lg border border-violet-200 bg-white p-3 dark:border-violet-800/50 dark:bg-gray-800/50">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Your NFTs:
              </span>
              <span className="flex items-center gap-2">
                <span className="text-2xl font-bold text-violet-600 dark:text-violet-400">
                  {nftsLoading ? "..." : balance}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-500">
                  {nfts.filter((n) => n.isStaked).length} staked
                </span>
              </span>
            </div>
          </div>

          {/* Mint Button */}
          <Button
            onClick={handleMint}
            disabled={isMinting || !isConnected}
            isLoading={isMinting}
            variant="primary"
            className="w-full"
          >
            {isMinting ? "Minting..." : "Mint Free Test NFT"}
          </Button>

          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Free to mint. You need at least 1 NFT to start staking.
          </p>
        </div>
      </Card>

      {/* Recent Mints */}
      {recentMints.length > 0 && (
        <Card className="border border-gray-200 dark:border-gray-700">
          <div className="border-b border-gray-200 px-4 py-3 dark:border-gray-700">
            <h4 className="font-semibold text-gray-900 dark:text-white">
              Recently Minted
            </h4>
          </div>
          <div className="space-y-2 p-3">
            {recentMints.map((mint) => (
              <div
                key={mint.tokenId}
                className="flex items-center justify-between rounded bg-gray-50 p-2 dark:bg-gray-800/50"
              >
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    NFT #{mint.tokenId}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {new Date(mint.timestamp * 1000).toLocaleTimeString()}
                  </p>
                </div>
                <a
                  href={`${SEPOLIA_EXPLORER}/tx/${mint.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-violet-600 hover:text-violet-700 dark:text-violet-400 dark:hover:text-violet-300"
                >
                  View Tx ↗
                </a>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Info Box */}
      <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 dark:border-blue-900/30 dark:bg-blue-900/20">
        <p className="text-xs text-blue-900 dark:text-blue-200">
          💡 <strong>Tip:</strong> You need NFTs in your wallet before staking.
          Start by minting a test NFT above!
        </p>
      </div>
    </div>
  );
}
