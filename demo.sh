#!/bin/bash

# Multi-Agent Treasury Demo
# Synthesis Hackathon 2026

echo "=== Multi-Agent Treasury DAO Demo ==="
echo "Synthesis Hackathon 2026"
echo ""

# Create demo wallets if they don't exist
echo "📝 Setting up demo wallets..."

for i in alpha beta gamma; do
    WALLET_FILE=".wallet_agent_${i}.json"
    if [ ! -f "$WALLET_FILE" ]; then
        echo "Creating wallet for Agent_${i^}..."
        # Generate random wallet
        node -e "
        const ethers = require('ethers');
        const wallet = ethers.Wallet.createRandom();
        const data = {
            address: wallet.address,
            privateKey: wallet.privateKey
        };
        require('fs').writeFileSync('$WALLET_FILE', JSON.stringify(data, null, 2));
        console.log('  Address:', wallet.address);
        "
    else
        echo "  Agent_${i^} wallet exists"
    fi
done

echo ""
echo "✅ Demo wallets ready"
echo ""

# Show project structure
echo "📁 Project Structure:"
tree -L 2 -I 'node_modules' || ls -R

echo ""
echo "🚀 Next Steps:"
echo ""
echo "1. Install dependencies:"
echo "   npm install"
echo ""
echo "2. Deploy contract (using Foundry):"
echo "   forge create --rpc-url https://mainnet.base.org \\"
echo "     --private-key \$PRIVATE_KEY \\"
echo "     contracts/MultiAgentTreasury.sol:MultiAgentTreasury"
echo ""
echo "3. Set contract address:"
echo "   export CONTRACT_ADDRESS=0x..."
echo ""
echo "4. Run demo:"
echo "   npm start"
echo ""
echo "📚 Documentation: README.md"
echo "🔗 GitHub: (to be published)"
echo ""
