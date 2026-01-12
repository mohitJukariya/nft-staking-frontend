"use client";

import { useState, useCallback } from "react";
import { useAppKit, useAppKitAccount } from "@reown/appkit/react";
import { Wallet, LogOut, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { formatAddress, copyToClipboard } from "@/lib/utils";

export function WalletConnect() {
  const { open: openWalletModal } = useAppKit();
  const { address, isConnected } = useAppKitAccount();
  const [copied, setCopied] = useState(false);

  const handleConnect = useCallback(() => {
    try {
      openWalletModal();
    } catch (error) {
      console.warn("Wallet modal error (may be expected):", error);
    }
  }, [openWalletModal]);

  const handleDisconnect = useCallback(() => {
    try {
      openWalletModal({ view: "Account" });
    } catch (error) {
      console.warn("Account modal error:", error);
    }
  }, [openWalletModal]);

  const handleCopy = useCallback(async () => {
    if (!address) return;
    try {
      await copyToClipboard(address);
      setCopied(true);
      toast.success("Address copied!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy address");
    }
  }, [address]);

  if (!isConnected || !address) {
    return (
      <Button
        variant="primary"
        onClick={handleConnect}
        className="gap-2"
      >
        <Wallet className="h-4 w-4" />
        Connect Wallet
      </Button>
    );
  }

  return (
    <Card variant="glass" className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 flex items-center justify-center">
          <Wallet className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-sm text-gray-400">Connected Wallet</p>
          <p className="font-semibold text-white">{formatAddress(address)}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="gap-1"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy
            </>
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDisconnect}
          className="gap-1"
        >
          <LogOut className="h-4 w-4" />
          Disconnect
        </Button>
      </div>
    </Card>
  );
}
