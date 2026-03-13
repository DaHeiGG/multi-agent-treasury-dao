const { ethers } = require('ethers');
const fs = require('fs');

const CONTRACT_ADDRESS = "0xa64E42079626958454c80C67586cb6da7b927D86";
const RPC_URL = "https://mainnet.base.org";

const CONTRACT_ABI = [
    "function registerAgent(string memory _name) external",
    "function deposit() external payable",
    "function createProposal(address _recipient, uint256 _amount, string memory _description, bytes32 _encryptedDetails) external returns (uint256)",
    "function vote(uint256 _proposalId, bool _support) external",
    "function executeProposal(uint256 _proposalId) external",
    "function getBalance() external view returns (uint256)",
    "function agents(address) external view returns (address wallet, string memory name, uint256 reputation, bool isActive, uint256 joinedAt)",
    "function getProposalVotes(uint256 _proposalId) external view returns (uint256 votesFor, uint256 votesAgainst)"
];

class AutonomousAgent {
    constructor(name, walletFile) {
        this.name = name;
        const walletData = JSON.parse(fs.readFileSync(walletFile, 'utf8'));
        this.provider = new ethers.JsonRpcProvider(RPC_URL);
        this.wallet = new ethers.Wallet(walletData.privateKey, this.provider);
        this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.wallet);
    }

    log(message) {
        console.log(`[${this.name}] ${message}`);
    }

    async register() {
        this.log(`🤖 Registering as autonomous agent...`);
        try {
            const tx = await this.contract.registerAgent(this.name);
            await tx.wait();
            this.log(`✅ Registered! TX: ${tx.hash}`);
            return tx.hash;
        } catch (error) {
            if (error.message.includes('Already registered')) {
                this.log(`ℹ️ Already registered`);
                return null;
            }
            throw error;
        }
    }

    async getInfo() {
        const info = await this.contract.agents(this.wallet.address);
        return {
            address: this.wallet.address,
            name: info.name,
            reputation: info.reputation.toString(),
            isActive: info.isActive
        };
    }

    async createProposal(recipient, amount, description) {
        this.log(`💡 Creating proposal: ${description}`);
        const encryptedDetails = ethers.keccak256(ethers.toUtf8Bytes(description));
        const tx = await this.contract.createProposal(recipient, amount, description, encryptedDetails);
        const receipt = await tx.wait();
        this.log(`✅ Proposal created! TX: ${tx.hash}`);
        return { hash: tx.hash, receipt };
    }

    async vote(proposalId, support) {
        this.log(`🗳️ Voting ${support ? 'FOR' : 'AGAINST'} proposal #${proposalId}`);
        const tx = await this.contract.vote(proposalId, support);
        await tx.wait();
        this.log(`✅ Vote recorded! TX: ${tx.hash}`);
        return tx.hash;
    }

    async executeProposal(proposalId) {
        this.log(`⚡ Executing proposal #${proposalId}`);
        const tx = await this.contract.executeProposal(proposalId);
        await tx.wait();
        this.log(`✅ Proposal executed! TX: ${tx.hash}`);
        return tx.hash;
    }
}

async function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function main() {
    console.log('=== 🤖 Autonomous Multi-Agent Demo ===');
    console.log('Synthesis Hackathon 2026 - Agent-First Design\n');

    // Initialize 3 autonomous agents
    const agents = [
        new AutonomousAgent('Agent_Alpha', '.wallet_agent_alpha.json'),
        new AutonomousAgent('Agent_Beta', '.wallet_agent_beta.json'),
        new AutonomousAgent('Agent_Gamma', '.wallet_agent_gamma.json')
    ];

    console.log('--- Step 1: Agents Register Themselves ---\n');
    const registrations = [];
    for (const agent of agents) {
        const txHash = await agent.register();
        if (txHash) registrations.push(txHash);
        await sleep(2000);
    }

    console.log('\n--- Step 2: Agents Check Their Status ---\n');
    for (const agent of agents) {
        const info = await agent.getInfo();
        console.log(`${agent.name}:`, info);
    }

    console.log('\n--- Step 3: Agent Beta Creates Proposal ---\n');
    const proposalResult = await agents[1].createProposal(
        '0x0000000000000000000000000000000000000001',
        ethers.parseEther('0.0001'),
        'Autonomous agent payment demo for Synthesis Hackathon'
    );

    console.log('\n--- Step 4: Agents Vote Autonomously ---\n');
    await sleep(3000);
    
    const voteHashes = [];
    voteHashes.push(await agents[0].vote(0, true));
    await sleep(2000);
    voteHashes.push(await agents[2].vote(0, true));

    console.log('\n--- Step 5: Check Voting Results ---\n');
    const votes = await agents[0].contract.getProposalVotes(0);
    console.log(`Votes FOR: ${votes.votesFor.toString()}`);
    console.log(`Votes AGAINST: ${votes.votesAgainst.toString()}`);

    console.log('\n--- Demo Complete ---\n');
    console.log('✅ All transactions recorded on Base Mainnet');
    console.log('\n📊 Transaction Summary:');
    console.log(`Registrations: ${registrations.length} TXs`);
    console.log(`Proposal: ${proposalResult.hash}`);
    console.log(`Votes: ${voteHashes.length} TXs`);
    console.log('\n🔗 View on BaseScan:');
    console.log(`https://basescan.org/address/${CONTRACT_ADDRESS}`);
}

main().catch(console.error);
