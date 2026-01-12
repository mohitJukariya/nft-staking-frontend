#!/usr/bin/env node

/**
 * Project Verification Script
 * Verifies all files and structure are in place
 * Run: node verify-project.js
 */

const fs = require("fs");
const path = require("path");

const requiredFiles = [
  // Configuration
  "package.json",
  ".env.local",
  ".env.example",
  ".gitignore",
  "tsconfig.json",
  "next.config.ts",
  "tailwind.config.ts",
  "postcss.config.mjs",
  ".eslintrc.json",

  // Documentation
  "README.md",
  "SETUP_GUIDE.md",
  "IMPLEMENTATION_GUIDE.md",
  "COMPLETION_SUMMARY.md",

  // Source files
  "src/app/layout.tsx",
  "src/app/page.tsx",
  "src/app/globals.css",
  "src/lib/reown.ts",
  "src/lib/store.ts",
  "src/lib/utils.ts",
  "src/lib/api.ts",
  "src/lib/env.ts",
  "src/lib/abi/NFTStakingABI.ts",
  "src/types/index.ts",

  // Providers
  "src/components/providers/ReownProvider.tsx",

  // UI Components
  "src/components/ui/Button.tsx",
  "src/components/ui/Card.tsx",
  "src/components/ui/Input.tsx",
  "src/components/ui/Badge.tsx",
  "src/components/ui/Dialog.tsx",

  // Wallet Components
  "src/components/wallet/WalletConnect.tsx",
  "src/components/wallet/ChainSelector.tsx",

  // Staking Components
  "src/components/staking/StakingStats.tsx",
  "src/components/staking/EVMStaking.tsx",
  "src/components/staking/SolanaStaking.tsx",
  "src/components/staking/RewardsClaim.tsx",
  "src/components/staking/ActivityLog.tsx",

  // Hooks
  "src/hooks/useStaking.ts",
  "src/hooks/useChain.ts",
  "src/hooks/useStakingOperations.ts",

  // Services
  "src/services/stakingService.ts",

  // Other
  "src/components/ErrorBoundary.tsx",
  "src/components/Toaster.tsx",
];

const requiredDirectories = [
  "src",
  "src/app",
  "src/components",
  "src/components/ui",
  "src/components/providers",
  "src/components/wallet",
  "src/components/staking",
  "src/lib",
  "src/lib/abi",
  "src/hooks",
  "src/services",
  "src/types",
  "public",
  "scripts",
];

console.log("\n🔍 Verifying NFT Staking dApp Frontend Project\n");
console.log("=" .repeat(50));

// Check directories
console.log("\n📁 Checking directories...");
let dirOk = 0;
requiredDirectories.forEach((dir) => {
  const fullPath = path.join(__dirname, dir);
  if (fs.existsSync(fullPath)) {
    console.log(`  ✅ ${dir}`);
    dirOk++;
  } else {
    console.log(`  ❌ ${dir} - MISSING`);
  }
});

// Check files
console.log("\n📄 Checking files...");
let fileOk = 0;
requiredFiles.forEach((file) => {
  const fullPath = path.join(__dirname, file);
  if (fs.existsSync(fullPath)) {
    console.log(`  ✅ ${file}`);
    fileOk++;
  } else {
    console.log(`  ❌ ${file} - MISSING`);
  }
});

// Summary
console.log("\n" + "=".repeat(50));
console.log("\n📊 Verification Summary:");
console.log(`   Directories: ${dirOk}/${requiredDirectories.length} ✓`);
console.log(`   Files: ${fileOk}/${requiredFiles.length} ✓`);

const totalRequired = requiredDirectories.length + requiredFiles.length;
const totalOk = dirOk + fileOk;
const percentage = Math.round((totalOk / totalRequired) * 100);

console.log(`   Overall: ${percentage}%\n`);

if (percentage === 100) {
  console.log("✅ All files and directories verified!");
  console.log("\n🚀 Ready to start development:");
  console.log("   1. npm install");
  console.log("   2. npm run dev");
  console.log("   3. Open http://localhost:3000\n");
  process.exit(0);
} else {
  console.log("❌ Some files are missing. Please check the list above.\n");
  process.exit(1);
}
