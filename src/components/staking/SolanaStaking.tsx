"use client";

import { useState } from "react";
import { useAppKitAccount, useAppKitProvider } from "@reown/appkit/react";
import { Connection, PublicKey, SystemProgram, Transaction } from "@solana/web3.js";
import type { Provider } from "@reown/appkit-adapter-solana/react";
import { motion } from "framer-motion";
import { Lock, ExternalLink, Zap } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { useAppStore } from "@/lib/store";
import { stakingService } from "@/services/stakingService";
import { env } from "@/lib/env";

const SOLANA_EXPLORER = "https://explorer.solana.com";
const SOLANA_RPC = env.NEXT_PUBLIC_SOLANA_RPC_URL;

export function SolanaStaking() {
  const { address: solanaAddress, isConnected } = useAppKitAccount({
    namespace: "solana",
  });
  const { walletProvider } = useAppKitProvider<Provider>("solana");
  const [stakeAmount, setStakeAmount] = useState("");
  const [isStaking, setIsStaking] = useState(false);
  const addActivityLog = useAppStore((state) => state.addActivityLog);

  // Get reward wallet from backend API or environment
  const getRewardWallet = async (): Promise<string> => {
    try {
      const response = await fetch(`${env.NEXT_PUBLIC_API_BASE_URL}/staking/config`);
      if (response.ok) {
        const data = await response.json();
        return data.solanaRewardWallet;
      }
    } catch (error) {
      console.error("Failed to fetch reward wallet from API:", error);
    }
    throw new Error("Reward wallet not configured. Please check your backend API.");
  };

  const handleStakeSolana = async () => {
    if (!solanaAddress || !walletProvider) {
      toast.error("Wallet not connected");
      return;
    }

    if (!stakeAmount || parseFloat(stakeAmount) === 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    setIsStaking(true);
    try {
      // Get reward wallet from API
      const rewardWallet = await getRewardWallet();

      const id = Math.random().toString();
      addActivityLog({
        id,
        action: `Staking ${stakeAmount} SOL`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "pending",
      });

      const connection = new Connection(SOLANA_RPC);
      const lamports = parseFloat(stakeAmount) * 1_000_000_000; // Convert SOL to lamports

      // Create transaction to transfer SOL to reward wallet
      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: new PublicKey(solanaAddress),
          toPubkey: new PublicKey(rewardWallet),
          lamports: Math.floor(lamports),
        })
      );

      transaction.feePayer = new PublicKey(solanaAddress);
      const blockHash = await connection.getLatestBlockhash();
      transaction.recentBlockhash = blockHash.blockhash;

      // Sign and send transaction
      const signedTransaction = await walletProvider.signTransaction(transaction);
      const txHash = await connection.sendRawTransaction(
        signedTransaction.serialize()
      );

      // Wait for confirmation
      await connection.confirmTransaction(txHash);

      // Record in backend
      await stakingService.stakeSOL(solanaAddress, parseFloat(stakeAmount), txHash);

      addActivityLog({
        id,
        action: `Staked ${stakeAmount} SOL`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "success",
        details: txHash,
      });

      toast.success(`Successfully staked ${stakeAmount} SOL!`);
      setStakeAmount("");
    } catch (error) {
      console.error("Staking error:", error);
      toast.error("Failed to stake SOL");
      addActivityLog({
        id: Math.random().toString(),
        action: `Staking ${stakeAmount} SOL`,
        timestamp: Math.floor(Date.now() / 1000),
        status: "error",
      });
    } finally {
      setIsStaking(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card variant="glass">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-white">
              Solana Staking Operations
            </h3>
            <Badge variant="info" className="text-xs">
              Devnet
            </Badge>
          </div>

          <Input
            type="number"
            label="Amount (SOL)"
            placeholder="0.001"
            value={stakeAmount}
            onChange={(e) => setStakeAmount(e.target.value)}
            step="0.001"
            min="0"
          />

          <Button
            variant="secondary"
            onClick={handleStakeSolana}
            isLoading={isStaking}
            disabled={isStaking || !isConnected || !stakeAmount}
            className="w-full gap-2"
          >
            <Lock className="h-4 w-4" />
            Stake SOL
          </Button>

          <div className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50">
            <p className="text-xs text-gray-400">
              💡 Enter the amount of SOL to stake. Staked SOL is transferred to the Solana rewards pool.
            </p>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
