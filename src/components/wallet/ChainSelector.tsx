"use client";

import { useState } from "react";
import { useAppKit } from "@reown/appkit/react";
import { motion } from "framer-motion";
import { Zap } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { useAppStore } from "@/lib/store";

type ChainType = "evm" | "solana";

interface ChainSelectProps {
  onChainSelect?: (chain: ChainType) => void;
}

export function ChainSelector({ onChainSelect }: ChainSelectProps) {
  const { open: openWalletModal } = useAppKit();
  const setChainType = useAppStore((state) => state.setChainType);
  const [open, setOpen] = useState(false);

  const handleChainSelect = (chain: ChainType) => {
    try {
      setChainType(chain);
      onChainSelect?.(chain);
      setOpen(false);
      
      // Delay wallet modal opening to ensure state is updated first
      setTimeout(() => {
        try {
          openWalletModal();
        } catch (error) {
          console.warn("Wallet modal error (may be expected):", error);
        }
      }, 100);
    } catch (error) {
      console.error("Error selecting chain:", error);
      setOpen(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="primary" className="gap-2">
          <Zap className="h-4 w-4" />
          Select Chain & Connect
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-center text-xl">
            Choose Your Blockchain
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          {/* EVM Option */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleChainSelect("evm")}
            className="group relative overflow-hidden rounded-lg border-2 border-violet-500/30 bg-gradient-to-br from-violet-600/10 to-violet-700/10 p-6 text-center transition-smooth hover:border-violet-500/60 hover:bg-violet-600/20"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/0 via-transparent to-violet-600/0 group-hover:from-violet-600/20 transition-smooth" />
            <div className="relative z-10 flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center">
                <span className="font-bold text-white text-lg">Ξ</span>
              </div>
              <div>
                <p className="font-semibold text-white">EVM</p>
                <p className="text-xs text-gray-400">Sepolia Testnet</p>
              </div>
            </div>
          </motion.button>

          {/* Solana Option */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => handleChainSelect("solana")}
            className="group relative overflow-hidden rounded-lg border-2 border-cyan-500/30 bg-gradient-to-br from-cyan-600/10 to-cyan-700/10 p-6 text-center transition-smooth hover:border-cyan-500/60 hover:bg-cyan-600/20"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-cyan-600/0 via-transparent to-cyan-600/0 group-hover:from-cyan-600/20 transition-smooth" />
            <div className="relative z-10 flex flex-col items-center gap-3">
              <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-cyan-500 to-cyan-600 flex items-center justify-center">
                <span className="font-bold text-white text-lg">◎</span>
              </div>
              <div>
                <p className="font-semibold text-white">Solana</p>
                <p className="text-xs text-gray-400">Devnet</p>
              </div>
            </div>
          </motion.button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
