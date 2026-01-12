"use client";

import { useState, useCallback, useEffect } from "react";
import { motion } from "framer-motion";
import { Zap, Menu, X } from "lucide-react";
import { WalletConnect } from "@/components/wallet/WalletConnect";
import { ChainSelector } from "@/components/wallet/ChainSelector";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { useAppStore } from "@/lib/store";
import { useAppKitAccount } from "@reown/appkit/react";
import { Button } from "@/components/ui/Button";
import type { ChainType } from "@/types";
import { useAppKit } from "@reown/appkit/react";

/**
 * Main NFT Staking Dashboard
 * Landing page with wallet connection and staking dashboard
 */
export default function StakingDashboard() {
  const { address, isConnected } = useAppKitAccount();
  const { open: openWalletModal } = useAppKit();
  const chainType = useAppStore((state) => state.chainType);
  const setChainType = useAppStore((state) => state.setChainType);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleChainAndConnect = useCallback((chain: ChainType) => {
    setChainType(chain);
    
    // Delay wallet modal opening to ensure state is updated
    setTimeout(() => {
      try {
        openWalletModal();
      } catch (error) {
        console.warn("Wallet modal error:", error);
      }
    }, 100);
  }, [setChainType, openWalletModal]);

  // Show dashboard when wallet is connected and chain is selected
  // Use chainType from store as the source of truth, not Wagmi connection state
  if (chainType) {
    return (
      <ErrorBoundary>
        <Dashboard />
      </ErrorBoundary>
    );
  }

  // Show landing page
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        {/* Header */}
        <header className="border-b border-slate-800/50 backdrop-blur-md bg-slate-950/50 sticky top-0">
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
                {!isConnected ? (
                <ChainSelector onChainSelect={handleChainAndConnect} />
                ) : (
                  <>
                    {chainType && (
                      <span className="text-sm text-violet-400 font-semibold">
                        {chainType === "evm" ? "EVM (Sepolia)" : "Solana (Devnet)"}
                      </span>
                    )}
                    <WalletConnect />
                  </>
                )}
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
                className="md:hidden mt-4 space-y-2 pb-4 border-t border-slate-800/50 pt-4"
              >
                {!isConnected ? (
                  <ChainSelector onChainSelect={handleChainAndConnect} />
                ) : (
                  <>
                    {chainType && (
                      <p className="text-sm text-gray-400">
                        Connected: <span className="text-violet-400">{chainType === "evm" ? "EVM" : "Solana"}</span>
                      </p>
                    )}
                    <WalletConnect />
                  </>
                )}
              </motion.div>
            )}
          </div>
        </header>

        {/* Main Content */}
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h2 className="text-5xl font-bold text-white mb-6">NFT Staking Platform</h2>
            
            {!isConnected ? (
              <>
                <p className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto">
                  Connect your wallet to stake NFTs and earn rewards on both EVM and Solana networks.
                </p>
                <div className="flex flex-col sm:flex-row justify-center gap-4">
                  <Button
                    onClick={() => handleChainAndConnect("evm")}
                    className="bg-violet-600 hover:bg-violet-700 text-white px-8 py-3 text-lg"
                  >
                    <Zap className="mr-2 h-5 w-5" />
                    EVM (Sepolia)
                  </Button>
                  <Button
                    onClick={() => handleChainAndConnect("solana")}
                    className="bg-cyan-600 hover:bg-cyan-700 text-white px-8 py-3 text-lg"
                  >
                    Solana (Devnet)
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-8 mb-8 text-left">
                  <h3 className="text-lg font-semibold text-white mb-4">Wallet Connected</h3>
                  <div className="space-y-3">
                    <div>
                      <p className="text-gray-400 text-sm">Network</p>
                      <p className="text-violet-400 font-semibold">
                        {chainType === "evm" ? "Ethereum Sepolia Testnet" : "Solana Devnet"}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Address</p>
                      <p className="text-white font-mono text-sm break-all">{address}</p>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-400 mb-8">
                  Staking features coming soon. Your wallet is ready!
                </p>
              </>
            )}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/50 bg-slate-950/50 mt-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <p className="text-center text-sm text-gray-500">
              © 2025 NFT Staking dApp • Multi-chain NFT Staking Platform
            </p>
          </div>
        </footer>
      </div>
    </ErrorBoundary>
  );
}
