import {
  solana,
  solanaDevnet,
  sepolia,
} from "@reown/appkit/networks";
import { WagmiAdapter } from "@reown/appkit-adapter-wagmi";
import type { AppKitNetwork } from "@reown/appkit/networks";
import { cookieStorage, createStorage, http } from "@wagmi/core";
import { env } from "@/lib/env";

// Get Project ID from environment variables
export const projectId = env.NEXT_PUBLIC_REOWN_APP_ID || "dummy-id-for-development";

// Warn if projectId is missing
if (typeof window === "undefined" && !env.NEXT_PUBLIC_REOWN_APP_ID && env.NEXT_PUBLIC_ENABLE_LOGGING) {
  console.warn("⚠️ NEXT_PUBLIC_REOWN_APP_ID is not set. Using dummy ID for development.");
}

// Define supported networks
export const networks = [
  solanaDevnet,
  sepolia,
] as [AppKitNetwork, ...AppKitNetwork[]];

// Set up metadata (displayed in wallet modal)
export const metadata = {
  name: "NFT Staking dApp",
  description: "Multi-chain NFT staking platform supporting EVM and Solana",
  url: env.NEXT_PUBLIC_APP_URL,
  icons: ["https://avatars.githubusercontent.com/u/179229932"],
};

// Create Wagmi Adapter for EVM chains
export const wagmiAdapter = new WagmiAdapter({
  storage: createStorage({
    storage: cookieStorage,
  }),
  ssr: true,
  projectId,
  networks,
  transports: {
    [sepolia.id]: http(env.NEXT_PUBLIC_SEPOLIA_RPC_URL),
  },
});

// Export Wagmi config for use in components
export const config = wagmiAdapter.wagmiConfig;
