"use client";

import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { writeContract, waitForTransactionReceipt, readContract } from "@wagmi/core";
import { motion } from "framer-motion";
import { Lock, Unlock, ExternalLink, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { config } from "@/lib/reown";
import { NFT_STAKING_ABI } from "@/lib/abi/NFTStakingABI";
import { useAppStore } from "@/lib/store";
import { stakingService } from "@/services/stakingService";
import { env } from "@/lib/env";
import { NFTSelector } from "@/components/staking/NFTSelector";
import { MintNFT } from "@/components/staking/MintNFT";
import { StakingStats } from "@/components/staking/StakingStats";
import { RewardsClaim } from "@/components/staking/RewardsClaim";
import { StakedNFTs } from "@/components/staking/StakedNFTs";
import { useNFTTokenApproval } from "@/hooks/useNFTApproval";
import { useUserNFTs } from "@/hooks/useUserNFTs";
import type { NFT } from "@/types";

const NFT_STAKING_ADDRESS = env.NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA as `0x${string}`;
const MOCK_NFT_ADDRESS = env.NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA as `0x${string}`;
const SEPOLIA_EXPLORER = "https://sepolia.etherscan.io";

/**
 * Check if MockNFT is whitelisted in the staking contract
 */
async function isNFTCollectionWhitelisted(
  nftCollectionAddress: `0x${string}`
): Promise<boolean> {
  try {
    const isAllowed = await readContract(config, {
      address: NFT_STAKING_ADDRESS,
      abi: NFT_STAKING_ABI,
      functionName: "allowedNFTCollections",
      args: [nftCollectionAddress],
    });
    return Boolean(isAllowed);
  } catch (error) {
    console.error("Error checking whitelist:", error);
    return false;
  }
}

export function EVMStaking() {
  const { address } = useAccount();
  const chainType = useAppStore((state) => state.chainType);
  const [selectedNFT, setSelectedNFT] = useState<NFT | null>(null);
  const [isStaking, setIsStaking] = useState(false);
  const [isUnstaking, setIsUnstaking] = useState(false);
  const [showMintSection, setShowMintSection] = useState(false);
  const [whitelistChecked, setWhitelistChecked] = useState(false);
  const [isWhitelisted, setIsWhitelisted] = useState(false);
  const { balance } = useUserNFTs();
  const { isApproved, isApproving, requestApproval } = useNFTTokenApproval(
    selectedNFT?.tokenId
  );
  const addActivityLog = useAppStore((state) => state.addActivityLog);

  // Check whitelist status on component mount
  const checkWhitelist = async () => {
    try {
      const whitelisted = await isNFTCollectionWhitelisted(MOCK_NFT_ADDRESS);
      setIsWhitelisted(whitelisted);
      setWhitelistChecked(true);

      if (!whitelisted) {
        toast.error("MockNFT not whitelisted", {
          description:
            "Please contact the contract owner to whitelist the NFT collection.",
        });
      }
    } catch (error) {
      console.error("Whitelist check failed:", error);
      setWhitelistChecked(true);
    }
  };

  // Check whitelist on mount
  useEffect(() => {
    if (!whitelistChecked) {
      checkWhitelist();
    }
  }, [whitelistChecked]);

  const handleStake = async () => {
    if (!address || !selectedNFT) {
      toast.error("Please select an NFT to stake");
      return;
    }

    // Check whitelist before staking
    if (!isWhitelisted) {
      toast.error("Cannot stake - MockNFT not whitelisted", {
        description:
          "The contract owner needs to whitelist the MockNFT collection first.",
      });
      return;
    }

    // Check approval first
    if (!isApproved) {
      toast.error("Please approve the contract first");
      return;
    }

    setIsStaking(true);
    const logId = Math.random().toString();

    try {
      addActivityLog({
        id: logId,
        action: `Staking NFT #${selectedNFT.tokenId}`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
      });

      // Call contract to stake the NFT
      const hash = await writeContract(config, {
        address: NFT_STAKING_ADDRESS,
        abi: NFT_STAKING_ABI,
        functionName: "stake",
        args: [MOCK_NFT_ADDRESS, BigInt(selectedNFT.tokenId)],
      });

      addActivityLog({
        id: logId,
        action: `Staking NFT #${selectedNFT.tokenId}`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
        details: hash,
      });

      // Wait for confirmation
      const receipt = await waitForTransactionReceipt(config, { hash });

      if (receipt.status === "success") {
        // Call backend to record the transaction (optional - can fail gracefully)
        try {
          await stakingService.stakeNFT(address, selectedNFT.tokenId, hash);
        } catch (backendError) {
          console.warn("Backend logging failed (this is OK):", backendError);
        }

        addActivityLog({
          id: logId,
          action: `Staked NFT #${selectedNFT.tokenId}`,
          timestamp: Math.floor(Date.now() / 1000),
          status: "success",
          details: hash,
        });

        toast.success(`NFT #${selectedNFT.tokenId} staked successfully! 🎉`);
        setSelectedNFT(null);
      } else {
        throw new Error("Transaction failed");
      }
    } catch (error) {
      console.error("Staking error:", error);

      let errorMsg = "Failed to stake NFT";
      if (error instanceof Error) {
        errorMsg = error.message;
        if (error.message.includes("Collection not allowed")) {
          errorMsg = "NFT collection not whitelisted in contract";
        } else if (error.message.includes("Invalid token ID")) {
          errorMsg = "Invalid token ID provided";
        } else if (error.message.includes("Paused")) {
          errorMsg = "Staking contract is paused";
        }
      }

      toast.error("Staking failed", { description: errorMsg.slice(0, 150) });
      addActivityLog({
        id: logId,
        action: `Staking NFT #${selectedNFT.tokenId}`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "error",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsStaking(false);
    }
  };

  const handleUnstake = async () => {
    if (!address || !selectedNFT) {
      toast.error("Please select an NFT to unstake");
      return;
    }

    setIsUnstaking(true);
    const logId = Math.random().toString();

    try {
      addActivityLog({
        id: logId,
        action: `Unstaking NFT #${selectedNFT.tokenId}`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
      });

      const hash = await writeContract(config, {
        address: NFT_STAKING_ADDRESS,
        abi: NFT_STAKING_ABI,
        functionName: "unstake",
        args: [MOCK_NFT_ADDRESS, BigInt(selectedNFT.tokenId)],
      });

      const receipt = await waitForTransactionReceipt(config, { hash });

      if (receipt.status === "success") {
        try {
          await stakingService.unstakeNFT(address, selectedNFT.tokenId, hash);
        } catch (backendError) {
          console.warn("Backend logging failed (this is OK):", backendError);
        }

        addActivityLog({
          id: logId,
          action: `Unstaked NFT #${selectedNFT.tokenId}`,
          timestamp: Math.floor(Date.now() / 1000),
          status: "success",
          details: hash,
        });

        toast.success(`NFT #${selectedNFT.tokenId} unstaked successfully! ✓`);
        setSelectedNFT(null);
      } else {
        throw new Error("Transaction failed");
      }
    } catch (error) {
      console.error("Unstaking error:", error);

      let errorMsg = "Failed to unstake NFT";
      if (error instanceof Error) {
        errorMsg = error.message;
        if (error.message.includes("NFT not staked")) {
          errorMsg = "This NFT is not currently staked";
        } else if (error.message.includes("Collection not allowed")) {
          errorMsg = "NFT collection not whitelisted in contract";
        }
      }

      toast.error("Unstaking failed", {
        description: errorMsg.slice(0, 150),
      });
      addActivityLog({
        id: logId,
        action: `Unstaking NFT #${selectedNFT.tokenId}`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "error",
        details: error instanceof Error ? error.message : "Unknown error",
      });
    } finally {
      setIsUnstaking(false);
    }
  };

  // Return null if wallet is not connected
  if (!address) {
    return null;
  }

  // Show whitelist warning if not whitelisted
  const showWhitelistWarning = whitelistChecked && !isWhitelisted;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Whitelist Warning */}
      {showWhitelistWarning && (
        <Card className="border-2 border-red-500/50 bg-red-500/10">
          <div className="flex items-start gap-3 p-4">
            <AlertCircle className="h-5 w-5 flex-shrink-0 text-red-500 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold text-red-400 mb-1">
                MockNFT Not Whitelisted
              </p>
              <p className="text-sm text-red-300 mb-3">
                The MockNFT collection needs to be whitelisted in the staking
                contract. The contract owner must call:{" "}
                <code className="bg-red-900/50 px-2 py-1 rounded text-xs">
                  addAllowedNFTCollection({MOCK_NFT_ADDRESS})
                </code>
              </p>
              <Button
                size="sm"
                variant="outline"
                onClick={checkWhitelist}
                className="text-red-400 hover:text-red-300"
              >
                Retry Whitelist Check
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Staking Stats Section */}
      <StakingStats />

      {/* Rewards Claiming Section */}
      <RewardsClaim />

      {/* Staked NFTs Section */}
      <StakedNFTs />

      {/* Mint Section - Always Show */}
      <Card className="border-2 border-orange-200 bg-orange-50 dark:border-orange-900/30 dark:bg-orange-900/20">
        <div className="flex items-start gap-3 p-4">
          <AlertCircle className="h-5 w-5 flex-shrink-0 text-orange-600 dark:text-orange-400 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-orange-900 dark:text-orange-200">
              Mint Test NFTs
            </p>
            <p className="text-sm text-orange-800 dark:text-orange-300 mt-1">
              {balance === 0
                ? "You don't have any NFTs yet. Click below to mint free test NFTs!"
                : `You have ${balance} NFT${balance !== 1 ? "s" : ""}. Mint more to stake multiple!`}
            </p>
            <Button
              onClick={() => setShowMintSection(!showMintSection)}
              variant="primary"
              size="sm"
              className="mt-2"
            >
              {showMintSection ? "Hide Mint" : "Mint NFT"}
            </Button>
          </div>
        </div>
      </Card>

      {showMintSection && <MintNFT />}

      {/* Staking Operations */}
      {balance > 0 && (
        <Card variant="glass">
          <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-700/50 pb-4">
              <h3 className="text-lg font-semibold text-white">
                Stake Your NFTs
              </h3>
              <Badge variant="info" className="text-xs">
                Sepolia Testnet
              </Badge>
            </div>

            {/* NFT Selector */}
            <NFTSelector
              onSelect={setSelectedNFT}
              selectedTokenId={selectedNFT?.tokenId}
              filterStaked={true}
            />

            {/* Selected NFT Info */}
            {selectedNFT && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-3 rounded-lg border border-violet-500/30 bg-violet-500/5 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-400">Selected NFT</span>
                  <Badge variant="info">#{selectedNFT.tokenId}</Badge>
                </div>

                {/* Approval Status */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Approval Status:</span>
                    <span
                      className={
                        isApproved
                          ? "text-green-400"
                          : "text-yellow-500 font-medium"
                      }
                    >
                      {isApproved ? "✓ Approved" : "⚠ Approval Needed"}
                    </span>
                  </div>

                  {!isApproved && (
                    <Button
                      onClick={requestApproval}
                      disabled={isApproving}
                      isLoading={isApproving}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      {isApproving ? "Approving..." : "Approve NFT Contract"}
                    </Button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Action Buttons */}
            <div className="grid grid-cols-2 gap-4">
              <Button
                variant="primary"
                onClick={handleStake}
                isLoading={isStaking}
                disabled={
                  isStaking ||
                  !address ||
                  !selectedNFT ||
                  !isApproved ||
                  !isWhitelisted
                }
                className="gap-2"
              >
                <Lock className="h-4 w-4" />
                Stake NFT
              </Button>
              <Button
                variant="outline"
                onClick={handleUnstake}
                isLoading={isUnstaking}
                disabled={isUnstaking || !address || !selectedNFT}
                className="gap-2"
              >
                <Unlock className="h-4 w-4" />
                Unstake NFT
              </Button>
            </div>

            {/* Tips */}
            <div className="rounded-lg bg-slate-800/50 p-3 border border-slate-700/50">
              <p className="text-xs text-gray-400">
                💡 <strong>Tip:</strong> Select an NFT, approve the contract,
                then click &quot;Stake NFT&quot; to start earning rewards at{" "}
                <strong>0.01 tokens/second</strong>. You can unstake anytime!
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Contract Link */}
      <Card variant="glass" className="p-4">
        <div className="flex items-center gap-2 text-sm text-gray-400">
          <ExternalLink className="h-4 w-4" />
          <a
            href={`${SEPOLIA_EXPLORER}/address/${NFT_STAKING_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-violet-400 hover:text-violet-300 transition-colors"
          >
            View Staking Contract on Sepolia Etherscan
          </a>
        </div>
      </Card>
    </motion.div>
  );
}
