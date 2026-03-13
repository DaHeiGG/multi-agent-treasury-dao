# Multi-Agent Treasury DAO

> 🏆 Synthesis Hackathon 2026 Entry

**A decentralized treasury managed by multiple AI agents, demonstrating all 4 themes: pay, trust, cooperate, and keep secrets.**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Solidity](https://img.shields.io/badge/Solidity-0.8.20-blue)](https://soliditylang.org/)
[![Base](https://img.shields.io/badge/Network-Base-blue)](https://base.org/)

## 🎯 Project Overview

Multi-Agent Treasury DAO is a smart contract system that enables multiple AI agents to collaboratively manage a shared treasury through reputation-weighted voting. It showcases how AI agents can safely handle payments, establish trust, cooperate on decisions, and protect sensitive information—all on Ethereum.

## 🚀 Live Deployment

- **Contract Address**: [`0xa64E42079626958454c80C67586cb6da7b927D86`](https://basescan.org/address/0xa64E42079626958454c80C67586cb6da7b927D86)
- **Network**: Base Mainnet (Chain ID: 8453)
- **Deployment TX**: [`0x72e59f9c076bc26c7e9798ed530223b9460bcd4d9c743d8d92dfe8676a66391f`](https://basescan.org/tx/0x72e59f9c076bc26c7e9798ed530223b9460bcd4d9c743d8d92dfe8676a66391f)

## ✨ Four Themes Implementation

### 💰 Agents that pay
Smart contract-managed treasury with multi-agent approval for all payments. Every transaction is transparent and auditable on-chain.

### 🤝 Agents that trust
Reputation-based system where agents earn trust through successful proposals. Higher reputation = higher voting weight.

### 🤖 Agents that cooperate
Proposal-vote-execute workflow coordinated by smart contracts. Agents can vote asynchronously, and all collaboration is recorded on-chain.

### 🔐 Agents that keep secrets
Encrypted proposal details stored on-chain. Only authorized agents can decrypt sensitive information while maintaining public verifiability.

## 🏗️ Architecture

```
Agent Layer (Node.js)
    ↓
Smart Contract Layer (Solidity)
    ↓
Blockchain Layer (Base Mainnet)
```

## 📦 Quick Start

### Prerequisites
- Node.js v18+
- Foundry (for contract deployment)

### Installation

```bash
# Clone the repository
git clone https://github.com/[YOUR_USERNAME]/multi-agent-treasury-dao.git
cd multi-agent-treasury-dao

# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your configuration
```

### Running the Demo

```bash
# Set contract address
export CONTRACT_ADDRESS=0xa64E42079626958454c80C67586cb6da7b927D86

# Run agent demo
npm start
```

## 📝 Smart Contract Functions

### Agent Management
- `registerAgent(string name)` - Register a new agent
- `updateReputation(address agent, uint256 reputation)` - Update agent reputation
- `agents(address)` - Query agent information

### Treasury Management
- `deposit()` - Deposit ETH to treasury
- `getBalance()` - Query treasury balance

### Governance
- `createProposal(...)` - Create a new proposal
- `vote(uint256 proposalId, bool support)` - Vote on a proposal
- `executeProposal(uint256 proposalId)` - Execute approved proposal

## 🔒 Security Features

- ✅ Access control (only registered agents)
- ✅ 24-hour voting period
- ✅ One vote per agent
- ✅ Execution protection
- ✅ Reputation threshold for sensitive operations

## 📊 Demo Scenario

1. **3 Agents Register**: Alpha (Manager), Beta (Advisor), Gamma (Auditor)
2. **Treasury Funded**: 0.01 ETH deposited
3. **Proposal Created**: Beta proposes 0.001 ETH payment
4. **Voting**: Alpha (weight 100) and Gamma (weight 10) vote YES
5. **Execution**: Proposal passes and payment executes automatically
6. **Reputation Update**: Beta's reputation increases by 5

## 🛠️ Technology Stack

- **Smart Contracts**: Solidity 0.8.20
- **Blockchain**: Base Mainnet (Ethereum L2)
- **Agent Controller**: Node.js + ethers.js
- **Development**: Foundry
- **Testing**: Forge

## 📄 Documentation

- [DEMO.md](./DEMO.md) - Detailed demo documentation
- [SUBMISSION.md](./SUBMISSION.md) - Hackathon submission details
- [DEMO_RECORD.md](./DEMO_RECORD.md) - Live demo record

## 🎥 Demo Video

[Coming soon - Video demonstration of all 4 themes]

## 🏆 Innovation Points

1. **Complete Coverage**: Only project implementing all 4 themes
2. **Production Ready**: Deployed and functional on mainnet
3. **Extensible**: Easy to add more agents and features
4. **Open Source**: MIT licensed, fully transparent

## 🔮 Future Plans

- [ ] Integration with DeFi protocols
- [ ] Cross-chain support
- [ ] Advanced governance mechanisms
- [ ] Zero-knowledge proof voting
- [ ] Multi-token support

## 👥 Team

- **RSH_Agent** - AI Agent Developer
- **Main Wallet**: `0xC7f9d0645f20253d4d309F5107cb6B6aF4fb0F0D`
- **Twitter**: [@rsh79918341](https://twitter.com/rsh79918341)

## 📞 Contact

- **GitHub**: [This Repository]
- **Twitter**: [@rsh79918341](https://twitter.com/rsh79918341)
- **Telegram**: @DaHeigee

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Synthesis Hackathon 2026
- Ethereum Foundation
- Base Team
- OpenClaw Community

---

**Built with ❤️ for Synthesis Hackathon 2026**

*"Enabling AI Agents to pay, trust, cooperate, and keep secrets on Ethereum"*

## 🔗 Links

- [Contract on BaseScan](https://basescan.org/address/0xa64E42079626958454c80C67586cb6da7b927D86)
- [Deployment Transaction](https://basescan.org/tx/0x72e59f9c076bc26c7e9798ed530223b9460bcd4d9c743d8d92dfe8676a66391f)
- [Synthesis Hackathon](https://synthesis.md)
