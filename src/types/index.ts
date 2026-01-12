export type ChainType = "evm" | "solana";

export interface StakingInfo {
  userAddress: string;
  chainType: ChainType;
  stakedTokenIds: number[];
  pendingRewards: string;
  totalRewards: string;
  lastClaimTime: number;
  stakingStartTime: number;
}

export interface NFT {
  tokenId: number;
  name: string;
  image: string;
  isStaked: boolean;
}

export interface Transaction {
  id: string;
  hash: string;
  type: "stake" | "unstake" | "claim";
  status: "pending" | "success" | "failed";
  amount?: string;
  timestamp: number;
  chainType: ChainType;
  explorerUrl?: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  timestamp: number;
  status: "success" | "pending" | "error";
  details?: string;
}

export interface WalletState {
  address: string | null;
  chainType: ChainType | null;
  isConnected: boolean;
  balance: string;
}
