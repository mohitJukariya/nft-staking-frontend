import axios from "axios";
import type { Transaction } from "@/types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api";

export const stakingService = {
  // EVM Staking
  async stakeNFT(address: string, tokenId: number, txHash: string) {
    const response = await axios.post<Transaction>(
      `${API_BASE_URL}/staking/stake-evm`,
      {
        address,
        tokenId,
        txHash,
      }
    );
    return response.data;
  },

  async unstakeNFT(address: string, tokenId: number, txHash: string) {
    const response = await axios.post<Transaction>(
      `${API_BASE_URL}/staking/unstake-evm`,
      {
        address,
        tokenId,
        txHash,
      }
    );
    return response.data;
  },

  async claimRewardsEVM(address: string, txHash: string) {
    const response = await axios.post<Transaction>(
      `${API_BASE_URL}/staking/claim-evm`,
      {
        address,
        txHash,
      }
    );
    return response.data;
  },

  // Solana Staking
  async stakeSOL(address: string, amount: number, txHash: string) {
    const response = await axios.post<Transaction>(
      `${API_BASE_URL}/staking/stake-solana`,
      {
        address,
        amount,
        txHash,
      }
    );
    return response.data;
  },

  async claimRewardsSolana(address: string, txHash: string) {
    const response = await axios.post<Transaction>(
      `${API_BASE_URL}/staking/claim-solana`,
      {
        address,
        txHash,
      }
    );
    return response.data;
  },

  // Get staking info
  async getStakingInfo(address: string) {
    const response = await axios.get(
      `${API_BASE_URL}/staking/info`,
      {
        params: { address },
      }
    );
    return response.data;
  },
};
