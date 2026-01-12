/**
 * Environment variables validation
 */

const requiredVars = [
  "NEXT_PUBLIC_REOWN_APP_ID",
  "NEXT_PUBLIC_APP_URL",
  "NEXT_PUBLIC_SEPOLIA_RPC_URL",
  "NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA",
  "NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA",
  "NEXT_PUBLIC_REWARD_TOKEN_ADDRESS_SEPOLIA",
  "NEXT_PUBLIC_SOLANA_RPC_URL",
  "NEXT_PUBLIC_API_BASE_URL",
];

const optionalVars = [
  "NEXT_PUBLIC_SEPOLIA_CHAIN_ID",
  "NEXT_PUBLIC_SOLANA_NETWORK",
  "NEXT_PUBLIC_ENABLE_LOGGING",
  "NEXT_PUBLIC_ENABLE_ANALYTICS",
];

export function validateEnv() {
  // Only validate on server side
  if (typeof window !== "undefined") {
    return; // Skip validation in browser
  }

  const missing = requiredVars.filter(
    (v) => !process.env[v]
  );

  if (missing.length > 0) {
    console.error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. Please check your .env file.`
    );
  }

  if (process.env.NEXT_PUBLIC_ENABLE_LOGGING === "true") {
    console.log("✓ Environment variables validated successfully");
  }
}

export const env = {
  // Required - use optional chaining to handle undefined
  NEXT_PUBLIC_REOWN_APP_ID: process.env.NEXT_PUBLIC_REOWN_APP_ID || "",
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  NEXT_PUBLIC_SEPOLIA_RPC_URL: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || "https://sepolia.infura.io/v3/",
  NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA: process.env.NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA || "",
  NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA: process.env.NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA || "",
  NEXT_PUBLIC_REWARD_TOKEN_ADDRESS_SEPOLIA: process.env.NEXT_PUBLIC_REWARD_TOKEN_ADDRESS_SEPOLIA || "",
  NEXT_PUBLIC_SOLANA_RPC_URL: process.env.NEXT_PUBLIC_SOLANA_RPC_URL || "https://api.devnet.solana.com",
  NEXT_PUBLIC_API_BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api",

  // Optional with defaults
  NEXT_PUBLIC_SEPOLIA_CHAIN_ID: process.env.NEXT_PUBLIC_SEPOLIA_CHAIN_ID || "11155111",
  NEXT_PUBLIC_SOLANA_NETWORK: process.env.NEXT_PUBLIC_SOLANA_NETWORK || "devnet",
  NEXT_PUBLIC_ENABLE_LOGGING: process.env.NEXT_PUBLIC_ENABLE_LOGGING === "true" ? true : false,
  NEXT_PUBLIC_ENABLE_ANALYTICS: process.env.NEXT_PUBLIC_ENABLE_ANALYTICS === "true" ? true : false,
} as const;
