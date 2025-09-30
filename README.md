# 🌐 CryMimic - Solana Copy Trading Bot

<div align="center">

![CryMimic](https://img.shields.io/badge/CryMimic-v1.0-cyan?style=for-the-badge)
![Solana](https://img.shields.io/badge/Solana-Mainnet-purple?style=for-the-badge)
![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge)

**Advanced AI-Powered Copy Trading Intelligence for Solana Blockchain**

*Detection → Scoring → Execution → Risk Management*

</div>

---

## ✨ Features

### 🔍 **Wallet Detection & Analysis**
- Real-time blockchain scanning
- Transaction history analysis
- Pattern recognition for profitable wallets
- Automated filtering of noise transactions

### 📊 **AI-Powered Scoring System**
CryMimic uses a sophisticated multi-factor scoring algorithm:

| Metric | Weight | Description |
|--------|--------|-------------|
| **Volume** | 25% | Total trading volume in USD |
| **Win Rate** | 30% | Percentage of profitable trades |
| **Consistency** | 20% | Regularity and pattern stability |
| **Risk** | 15% | Volatility and loss management |
| **Frequency** | 10% | Trading activity level |

### 🎯 **Smart Filtering**

- **Volume Threshold**: Ignore small trades below configurable minimum
- **Time Window**: Analyze N last transactions / X last days
- **LP Exclusion**: Auto-filter liquidity pool operations
- **DEX Whitelist**: Only track approved AMMs (Orca, Raydium, Jupiter)
- **Program ID Matching**: Intelligent instruction pattern detection

### 🛡️ **Risk Management Features**

- **Frontrunning Detection**: Monitor mempool activity
- **Gas Optimization**: Strategic priority fee management
- **Position Sizing**: Scale based on wallet score
- **Real-time Alerts**: Notifications for high-score opportunities

---

## 🚀 Quick Start

### Prerequisites

```bash
Node.js 18+ 
npm or yarn
```

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/crymimic.git
cd crymimic

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🎨 Tech Stack

- **Frontend**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS (Cyberpunk Dark Theme)
- **Blockchain**: @solana/web3.js
- **State Management**: React Hooks

---

## 📁 Project Structure

```
crymimic/
├── app/
│   ├── page.tsx           # Main dashboard
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles & animations
├── components/
│   ├── WalletScanner.tsx  # Wallet analysis input
│   ├── WalletDashboard.tsx # Wallet leaderboard
│   ├── WalletCard.tsx     # Individual wallet details
│   └── ConfigPanel.tsx    # Filter configuration
├── lib/
│   ├── solana-service.ts  # Blockchain interaction
│   └── scoring-service.ts # AI scoring algorithms
└── types/
    └── index.ts           # TypeScript definitions
```

---

## 🔧 Configuration

### RPC Endpoint

You can configure your Solana RPC endpoint in the scanner:

```typescript
// Free (rate-limited)
https://api.mainnet-beta.solana.com

// Recommended for production
https://YOUR-RPC-PROVIDER.com
```

**Recommended providers:**
- Helius
- QuickNode  
- Alchemy
- Triton

### Filter Configuration

Customize detection parameters:

```typescript
{
  minVolume: 100,              // Minimum trade volume in USD
  maxDaysHistory: 30,          // Days to look back
  maxTransactions: 100,        // Max TX to fetch per wallet
  excludeLPOperations: true,   // Filter LP deposits/withdrawals
  whitelistedPrograms: [...]   // Allowed DEX program IDs
}
```

---

## 🎯 Usage Guide

### 1. **Scan a Wallet**

Enter a Solana wallet address in the scanner:
```
Example: 7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU
```

### 2. **Analyze Results**

The bot will:
- ✅ Fetch transaction history
- ✅ Filter by your configuration
- ✅ Calculate comprehensive metrics
- ✅ Assign a score (0-100) and grade (F to A+)

### 3. **Monitor Dashboard**

View all tracked wallets ranked by score with:
- Real-time metrics
- Win rate analysis
- Risk assessment
- Recent transaction history

### 4. **Copy Trading** (Coming Soon)

One-click copy trading with:
- Automatic position mirroring
- Custom allocation sizing
- Stop-loss protection
- Gas optimization

---

## 📊 Scoring Methodology

### Metrics Explained

**Total Volume**: Cumulative USD value of all trades
- Higher volume = more significant trading activity

**Win Rate**: Percentage of profitable trades
- Calculated from P&L of each swap
- Higher = more consistent profits

**Consistency**: Regularity of trading patterns
- Based on variance of time between trades
- Lower variance = higher consistency score

**Risk Score**: Volatility and loss management
- Largest loss ratio to total volume
- Volume variance across trades
- Lower risk = better score

**Average Hold Time**: Mean time between transactions
- Indicates trading style (scalper vs. holder)

---

## 🔐 Security & Privacy

- ⚠️ **Read-Only**: CryMimic only reads public blockchain data
- 🔒 **No Private Keys**: Never stores or requests wallet private keys
- 🌐 **Public Data**: All analyzed data is publicly available on Solana
- 💼 **Local First**: All processing happens client-side

---

## 🛣️ Roadmap

- [x] Wallet detection & scoring
- [x] Multi-DEX support
- [x] Advanced filtering
- [x] Cyberpunk UI
- [ ] Real-time copy trading execution
- [ ] Telegram bot integration
- [ ] Portfolio tracking
- [ ] Backtesting engine
- [ ] Multi-wallet monitoring
- [ ] Alert system
- [ ] Mobile app

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## ⚠️ Disclaimer

**This software is for educational purposes only.**

- Trading cryptocurrencies carries substantial risk
- Past performance does not guarantee future results
- CryMimic is not financial advice
- Use at your own risk - DYOR (Do Your Own Research)
- The developers are not responsible for any financial losses

---

## 📜 License

MIT License - see [LICENSE](LICENSE) file for details

---

## 💬 Support

- 🐛 **Issues**: [GitHub Issues](https://github.com/yourusername/crymimic/issues)
- 💡 **Discussions**: [GitHub Discussions](https://github.com/yourusername/crymimic/discussions)
- 📧 **Email**: support@crymimic.io

---

<div align="center">

**Built with 💜 for the Solana Community**

*Detection → Scoring → Execution → Risk Management*

⚡ Powered by Solana

</div>
