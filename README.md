# NFT Staking dApp Frontend

A modern, multi-chain NFT staking application supporting both EVM (Sepolia) and Solana (Devnet) networks.

## 🚀 Features

- **Multi-Chain Support**: Connect and stake on both EVM and Solana networks
- **Wallet Integration**: Uses Reown AppKit for seamless wallet connections
- **Chain Selection UI**: User-friendly interface to select networks before connecting
- **EVM Staking**: Stake/unstake NFTs with automatic reward calculation
- **Solana Staking**: Simplified staking via SOL transfers
- **Real-time Rewards**: Track pending rewards and claim them anytime
- **Activity Logging**: Complete transaction history with status tracking
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Modern UI**: Beautiful gradient design with smooth animations

## 📋 Prerequisites

- Node.js >= 18
- npm or yarn package manager
- MetaMask or other EVM wallet (for EVM staking)
- Phantom or other Solana wallet (for Solana staking)
- Sepolia ETH testnet tokens
- Solana Devnet tokens

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env.local` and update with your values:

```bash
cp .env.example .env.local
```

**Required Variables:**
- `NEXT_PUBLIC_REOWN_APP_ID` - Your Reown project ID (provided: `10fe407e642658dc841d29a8409ccd5a`)
- `NEXT_PUBLIC_APP_URL` - Application URL (default: `http://localhost:3000`)

**Contract Addresses (Sepolia):**
- `NEXT_PUBLIC_MOCK_NFT_ADDRESS_SEPOLIA=0x18dE2156306f4579c42f3CE0F65F9bDd8dDA4D20`
- `NEXT_PUBLIC_NFT_STAKING_ADDRESS_SEPOLIA=0xf66E8845d7414b1c3eB3d7D6913ADfFD90faDcAc`
- `NEXT_PUBLIC_REWARD_TOKEN_ADDRESS_SEPOLIA=0xF497Beaf2DE8447E9B9C372285ec55f6BE242F6A`

**RPC Endpoints:**
- Add your own RPC endpoints for better reliability (Alchemy, Infura, QuickNode)

### 3. Start Development Server

```bash
npm run dev
```

Application will be available at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
npm start
```

## 📁 Project Structure

```
frontend/
├── src/
│   ├── app/              # Next.js app directory
│   │   ├── page.tsx      # Main dashboard
│   │   ├── layout.tsx    # Root layout with providers
│   │   └── globals.css   # Global styles
│   ├── components/
│   │   ├── providers/    # React providers (Reown, Wagmi, etc.)
│   │   ├── ui/           # Reusable UI components
│   │   ├── wallet/       # Wallet connection components
│   │   └── staking/      # Staking-related components
│   ├── lib/
│   │   ├── reown.ts      # Reown AppKit configuration
│   │   ├── store.ts      # Zustand state management
│   │   ├── utils.ts      # Utility functions
│   │   ├── abi/          # Contract ABIs
│   │   └── env.ts        # Environment validation
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API and blockchain services
│   └── types/            # TypeScript type definitions
├── public/               # Static assets
├── .env.example          # Environment variables template
├── next.config.ts        # Next.js configuration
├── tailwind.config.ts    # Tailwind CSS configuration
└── tsconfig.json         # TypeScript configuration
```

## 🔧 Key Components

### Wallet Connection Flow

1. User clicks "Select Chain & Connect"
2. Selects EVM (Sepolia) or Solana (Devnet)
3. ChainSelector component opens Reown modal with correct namespace
4. User selects wallet (MetaMask, Phantom, etc.)
5. Wallet address is stored in Zustand store

### Staking Operations

**EVM Staking:**
- Stake NFTs by entering token ID
- Automatic reward calculation: 0.01 tokens/second per NFT
- Unstake anytime
- Claim rewards in reward tokens

**Solana Staking:**
- Transfer SOL to staking pool (simplified version)
- Records transaction in backend
- Claim rewards via transaction

### Activity Tracking

- All transactions logged with timestamp and status
- Real-time updates via polling
- Transaction explorer links for verification

## 🎨 Design System

### Colors
- Primary: Violet (#7c3aed)
- Secondary: Pink (#ec4899)
- Accent: Cyan (#06b6d4)
- Background: Dark gradient (slate-950 to slate-900)

### Components
- Custom Button with variants (primary, secondary, outline, ghost)
- Card with glass morphism effect
- Input with validation
- Badge for status indicators
- Dialog for modals

### Animations
- Fade-in on mount
- Slide-up for elements
- Pulse for loading states
- Smooth transitions throughout

## 🔌 API Endpoints

The frontend expects these backend endpoints:

```
POST /api/staking/stake-evm
POST /api/staking/unstake-evm
POST /api/staking/claim-evm
POST /api/staking/stake-solana
POST /api/staking/claim-solana
GET /api/staking/info
GET /api/nfts
GET /api/transactions
```

Refer to backend documentation for implementation details.

## 🧪 Testing

### Test Wallet Addresses (Sepolia)
- Use your MetaMask test accounts
- Request testnet ETH from Sepolia faucet

### Test Wallet Addresses (Solana Devnet)
- Use your Phantom test accounts
- Request SOL from Solana Devnet faucet

## 🚨 Common Issues

### 1. "Project ID is not defined"
- Ensure `NEXT_PUBLIC_REOWN_APP_ID` is in `.env.local`
- Restart dev server after adding env variables

### 2. Wallet not connecting
- Check that browser supports the wallet
- Ensure wallet is on correct network (Sepolia for EVM, Devnet for Solana)
- Clear browser cache and try again

### 3. Transactions failing
- Check sufficient balance for gas fees (EVM) or transaction fees (Solana)
- Verify contract addresses are correct
- Check RPC endpoint is working

## 📱 Browser Support

- Chrome/Edge: Latest versions ✓
- Firefox: Latest versions ✓
- Safari: Latest versions ✓
- Mobile browsers: Supported ✓

## 🔐 Security Notes

- Never expose private keys
- All transactions signed on client-side
- Backend validates all transactions
- Contract interactions use ethers.js/web3.js
- Solana transactions verified via blockchain

## 📚 Resources

- [Reown AppKit Docs](https://docs.reown.com/appkit)
- [Wagmi Documentation](https://wagmi.sh)
- [Solana Web3.js Docs](https://solana-labs.github.io/solana-web3.js/)
- [Tailwind CSS](https://tailwindcss.com)
- [Framer Motion](https://www.framer.com/motion/)

## 📄 License

MIT License - See LICENSE file for details

## ✅ Deployment Checklist

- [ ] Set production environment variables
- [ ] Test on testnet thoroughly
- [ ] Verify contract addresses
- [ ] Setup error monitoring (Sentry, etc.)
- [ ] Configure CORS for backend API
- [ ] Enable analytics
- [ ] Setup CI/CD pipeline
- [ ] Domain and SSL configured
- [ ] Backup private keys and secrets

## 🤝 Contributing

1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit pull request

## 📧 Support

For issues or questions:
1. Check GitHub issues
2. Review documentation
3. Open a new issue with detailed description

---

**Built with ❤️ using Next.js, Reown AppKit, and Tailwind CSS**
