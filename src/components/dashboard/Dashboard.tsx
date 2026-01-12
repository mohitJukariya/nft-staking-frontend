"use client";

import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Zap, Menu, X, LogOut, AlertCircle } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { useAppKitAccount } from "@reown/appkit/react";
import { useAppKit } from "@reown/appkit/react";
import { useAccount } from "wagmi";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatAddress } from "@/lib/utils";
import { EVMStaking } from "@/components/staking/EVMStaking";
import { SolanaStaking } from "@/components/staking/SolanaStaking";
import { ActivityLog } from "@/components/staking/ActivityLog";

type TabType = "stake" | "activity";

interface WalletMismatch {
  hasMismatch: boolean;
  selectedChain: string | null;
  actualChain: string | null;
  message: string;
}

/**
 * Main staking dashboard
 * Displays different staking interfaces based on chain type
 */
export function Dashboard() {
  const { address: appKitAddress } = useAppKitAccount();
  const wagmiAccount = useAccount();
  const { open: openWalletModal } = useAppKit();
  const chainType = useAppStore((state) => state.chainType);
  const setChainType = useAppStore((state) => state.setChainType);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>("stake");
  const [walletMismatch, setWalletMismatch] = useState<WalletMismatch>({
    hasMismatch: false,
    selectedChain: null,
    actualChain: null,
    message: "",
  });

  // Detect wallet mismatch
  useEffect(() => {
    const isEVMConnected = wagmiAccount.isConnected && wagmiAccount.address;
    const isSolanaConnected = appKitAddress && appKitAddress.length > 40;

    let actualChain: string | null = null;
    let message = "";
    let hasMismatch = false;

    // Determine actual connected chain
    if (isEVMConnected) {
      actualChain = "evm";
    } else if (isSolanaConnected) {
      actualChain = "solana";
    }

    // Check for mismatch
    if (chainType && actualChain && chainType !== actualChain) {
      hasMismatch = true;
      message = `You selected ${chainType.toUpperCase()} but connected with ${actualChain.toUpperCase()} wallet. Please reconnect with the correct wallet.`;
      console.warn(`⚠️ Wallet Mismatch:`, message);
    }

    setWalletMismatch({
      hasMismatch,
      selectedChain: chainType,
      actualChain,
      message,
    });
  }, [chainType, wagmiAccount.isConnected, wagmiAccount.address, appKitAddress]);

  // Get correct address based on actual chain
  const displayAddress = useMemo(() => {
    if (wagmiAccount.isConnected && wagmiAccount.address) {
      return wagmiAccount.address;
    }
    return appKitAddress || "";
  }, [wagmiAccount.address, wagmiAccount.isConnected, appKitAddress]);

  const handleDisconnect = () => {
    try {
      // First set chainType to null to go back to landing page
      setChainType(null);
      // Then open wallet modal to disconnect
      openWalletModal({ view: "Account" });
    } catch (error) {
      console.warn("Disconnect error:", error);
    }
  };

  const handleSwitchChain = () => {
    // Disconnect and clear chainType to go back to landing page
    // User can then select a different chain
    setChainType(null);
    try {
      openWalletModal({ view: "Account" });
    } catch (error) {
      console.warn("Switch chain error:", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Wallet Mismatch Warning Banner */}
      {walletMismatch.hasMismatch && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-500/10 border-b border-red-500/30 backdrop-blur-md"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-400">
                  ⚠️ Wallet Mismatch Detected
                </p>
                <p className="text-xs text-red-300 mt-1">
                  {walletMismatch.message}
                </p>
                <p className="text-xs text-red-200 mt-2">
                  Selected Chain: <span className="font-mono">{walletMismatch.selectedChain?.toUpperCase()}</span>
                  {" "}| Actual Wallet: <span className="font-mono">{walletMismatch.actualChain?.toUpperCase()}</span>
                </p>
              </div>
              <Button
                onClick={() => {
                  setChainType(null);
                  openWalletModal({ view: "Account" });
                }}
                size="sm"
                className="text-xs bg-red-600 hover:bg-red-700 whitespace-nowrap"
              >
                Reconnect
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <header className="border-b border-slate-800/50 backdrop-blur-md bg-slate-950/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
                <Zap className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">NFT Staking</h1>
                <p className="text-xs text-gray-400">Multi-chain dApp</p>
              </div>
            </div>

            {/* Desktop Controls */}
            <div className="hidden md:flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
                  <span className="text-xs font-bold text-white">
                    {displayAddress?.slice(0, 1).toUpperCase()}
                  </span>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Connected</p>
                  <p className="text-sm font-semibold text-white">{formatAddress(displayAddress || "")}</p>
                </div>
              </div>
              <div className="h-6 w-px bg-slate-700" />
              <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
                walletMismatch.hasMismatch 
                  ? "bg-red-600/20 text-red-400" 
                  : "bg-violet-600/20 text-violet-400"
              }`}>
                {chainType === "evm" ? "Ethereum Sepolia" : "Solana Devnet"}
              </span>
              <Button
                onClick={handleSwitchChain}
                variant="outline"
                size="sm"
                className="text-xs"
              >
                Switch Chain
              </Button>
              <Button
                onClick={handleDisconnect}
                variant="ghost"
                size="sm"
                className="gap-1"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Disconnect</span>
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden"
            >
              {isMobileMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </Button>
          </div>

          {/* Mobile Menu */}
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="md:hidden mt-4 space-y-3 pb-4 border-t border-slate-800/50 pt-4"
            >
              <div className="bg-slate-800/50 rounded-lg p-3">
                <p className="text-xs text-gray-400">Connected Wallet</p>
                <p className="text-sm font-mono text-white break-all">{displayAddress}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleSwitchChain}
                  variant="outline"
                  size="sm"
                  className="flex-1 text-xs"
                >
                  Switch Chain
                </Button>
                <Button
                  onClick={handleDisconnect}
                  variant="ghost"
                  size="sm"
                  className="flex-1"
                >
                  <LogOut className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b border-slate-800">
          <button
            onClick={() => setActiveTab("stake")}
            className={`px-4 py-2 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === "stake"
                ? "border-violet-600 text-violet-400"
                : "border-transparent text-gray-400 hover:text-gray-300"
            }`}
          >
            Staking
          </button>
          <button
            onClick={() => setActiveTab("activity")}
            className={`px-4 py-2 font-semibold text-sm border-b-2 transition-colors ${
              activeTab === "activity"
                ? "border-violet-600 text-violet-400"
                : "border-transparent text-gray-400 hover:text-gray-300"
            }`}
          >
            Activity
          </button>
        </div>

        {/* Tab Content */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          key={activeTab}
          className="space-y-6"
        >
          {activeTab === "stake" && (
            <>
              {chainType === "evm" ? (
                <EVMStaking />
              ) : chainType === "solana" ? (
                <SolanaStaking />
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-gray-400">Select a chain to continue</p>
                </Card>
              )}
            </>
          )}

          {activeTab === "activity" && <ActivityLog />}
        </motion.div>
      </main>
    </div>
  );
}
