/**
 * API Configuration
 * Centralized API endpoint configuration
 */

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

export const API_ENDPOINTS = {
  // Staking
  STAKING_STAKE_EVM: `${API_BASE_URL}/staking/stake-evm`,
  STAKING_UNSTAKE_EVM: `${API_BASE_URL}/staking/unstake-evm`,
  STAKING_CLAIM_EVM: `${API_BASE_URL}/staking/claim-evm`,
  STAKING_STAKE_SOLANA: `${API_BASE_URL}/staking/stake-solana`,
  STAKING_CLAIM_SOLANA: `${API_BASE_URL}/staking/claim-solana`,
  STAKING_INFO: `${API_BASE_URL}/staking/info`,

  // NFTs
  NFTS_LIST: `${API_BASE_URL}/nfts`,
  NFTS_BY_ADDRESS: `${API_BASE_URL}/nfts`,

  // Transactions
  TRANSACTIONS_LIST: `${API_BASE_URL}/transactions`,
  TRANSACTIONS_BY_ADDRESS: `${API_BASE_URL}/transactions`,
} as const;

export const API_TIMEOUTS = {
  SHORT: 5000,      // 5 seconds
  MEDIUM: 30000,    // 30 seconds
  LONG: 120000,     // 2 minutes
} as const;
