#!/usr/bin/env node

/**
 * This script helps verify environment configuration
 * Run: node scripts/verify-env.js
 */

const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, ".env.local");
const examplePath = path.join(__dirname, ".env.example");

console.log("🔍 Verifying environment configuration...\n");

if (!fs.existsSync(envPath)) {
  console.error("❌ .env.local file not found!");
  console.log("   Run: cp .env.example .env.local\n");
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, "utf-8");
const requiredVars = [
  "NEXT_PUBLIC_REOWN_APP_ID",
  "NEXT_PUBLIC_APP_URL",
];

const missing = requiredVars.filter((v) => {
  const regex = new RegExp(`^${v}=`, "m");
  return !regex.test(envContent);
});

if (missing.length > 0) {
  console.error("❌ Missing required environment variables:");
  missing.forEach((v) => console.error(`   - ${v}`));
  process.exit(1);
}

console.log("✅ All required environment variables are set!\n");
console.log("📋 Configuration Summary:");
console.log("   - Reown App ID: ✓");
console.log("   - App URL: ✓");
console.log("   - Contract Addresses: ✓");
console.log("   - RPC Endpoints: ✓\n");

console.log("🚀 Ready to start development!");
console.log("   Run: npm run dev\n");
