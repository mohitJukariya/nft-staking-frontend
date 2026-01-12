"use client";

import React, { useState } from "react";
import { useUserNFTs } from "@/hooks/useUserNFTs";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { NFT } from "@/types";
import Image from "next/image";

interface NFTSelectorProps {
  onSelect: (nft: NFT) => void;
  disabled?: boolean;
  selectedTokenId?: number;
  filterStaked?: boolean; // If true, hide already staked NFTs
}

/**
 * Dropdown/grid component for selecting an NFT to stake
 * Shows user's NFTs with images and staking status
 */
export const NFTSelector: React.FC<NFTSelectorProps> = ({
  onSelect,
  disabled = false,
  selectedTokenId,
  filterStaked = true,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { nfts, isLoading, balance } = useUserNFTs();

  // Filter NFTs based on criteria
  const availableNFTs = nfts.filter((nft) => {
    if (filterStaked && nft.isStaked) return false;
    return true;
  });

  const selectedNFT = nfts.find((nft) => nft.tokenId === selectedTokenId);

  const handleSelect = (nft: NFT) => {
    onSelect(nft);
    setIsOpen(false);
  };

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between">
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Select NFT to Stake
        </label>
        <span className="text-xs text-gray-500 dark:text-gray-400">
          {isLoading ? "Loading..." : `${availableNFTs.length} available`}
        </span>
      </div>

      {/* Selected NFT Display */}
      <div className="mb-3">
        {selectedNFT ? (
          <Card className="overflow-hidden border-2 border-violet-500">
            <div className="flex items-center gap-3 p-3">
              <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-gray-200 dark:bg-gray-700">
                <Image
                  src={selectedNFT.image}
                  alt={selectedNFT.name}
                  width={64}
                  height={64}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  {selectedNFT.name}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Token ID: #{selectedNFT.tokenId}
                </p>
                {selectedNFT.isStaked && (
                  <Badge variant="info" className="mt-1">
                    Already Staked
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ) : (
          <div className="rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-4 text-center dark:border-gray-600 dark:bg-gray-900/30">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {isLoading ? "Loading NFTs..." : "No NFT selected"}
            </p>
          </div>
        )}
      </div>

      {/* NFT Selector Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        disabled={disabled || isLoading || availableNFTs.length === 0}
        variant="outline"
        className="w-full justify-between"
      >
        <span>
          {selectedNFT ? "Change NFT" : "Choose from your NFTs"}
        </span>
        <span className="text-lg">
          {isOpen ? "▲" : "▼"}
        </span>
      </Button>

      {/* NFT Grid Dropdown */}
      {isOpen && (
        <Card className="absolute right-0 left-0 z-50 mt-2 max-h-96 overflow-y-auto">
          {availableNFTs.length === 0 ? (
            <div className="space-y-2 p-4 text-center">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {balance === 0
                  ? "You don't own any NFTs. Mint some first!"
                  : "All NFTs are already staked"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-3">
              {availableNFTs.map((nft) => (
                <button
                  key={nft.tokenId}
                  onClick={() => handleSelect(nft)}
                  className={`overflow-hidden rounded-lg border-2 transition-all ${
                    selectedTokenId === nft.tokenId
                      ? "border-violet-500 shadow-lg shadow-violet-500/30"
                      : "border-gray-200 hover:border-violet-400 dark:border-gray-700 dark:hover:border-violet-500"
                  } bg-white p-2 dark:bg-gray-800`}
                >
                  <div className="aspect-square overflow-hidden rounded mb-2">
                    <Image
                      src={nft.image}
                      alt={nft.name}
                      width={120}
                      height={120}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="text-left">
                    <p className="truncate text-xs font-medium text-gray-900 dark:text-white">
                      {nft.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      #{nft.tokenId}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Stats */}
      <div className="mt-3 flex justify-between text-xs text-gray-600 dark:text-gray-400">
        <span>Available: {availableNFTs.length}</span>
        <span>Staked: {nfts.filter((n) => n.isStaked).length}</span>
        <span>Total: {balance}</span>
      </div>
    </div>
  );
};

/**
 * Compact selector for inline use
 */
export const NFTSelectorCompact: React.FC<Omit<NFTSelectorProps, "selectedTokenId">> = ({
  onSelect,
  disabled,
  filterStaked,
}) => {
  const { nfts, isLoading } = useUserNFTs();

  const availableNFTs = nfts.filter((nft) => {
    if (filterStaked && nft.isStaked) return false;
    return true;
  });

  if (isLoading) {
    return (
      <select disabled className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 dark:border-gray-600 dark:bg-gray-800 dark:text-white">
        <option>Loading NFTs...</option>
      </select>
    );
  }

  return (
    <select
      onChange={(e) => {
        const nft = nfts.find((n) => n.tokenId === parseInt(e.target.value));
        if (nft) onSelect(nft);
      }}
      disabled={disabled || availableNFTs.length === 0}
      className="w-full rounded border border-gray-300 bg-white px-3 py-2 text-gray-900 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-600 dark:bg-gray-800 dark:text-white"
    >
      <option value="">
        {availableNFTs.length === 0 ? "No NFTs available" : "Select an NFT"}
      </option>
      {availableNFTs.map((nft) => (
        <option key={nft.tokenId} value={nft.tokenId}>
          {nft.name} (#{nft.tokenId})
        </option>
      ))}
    </select>
  );};