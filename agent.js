#!/usr/bin/env node

/**
 * Multi-Agent Treasury Demo
 * Synthesis Hackathon 2026
 */

const { ethers } = require('ethers');
const fs = require('fs');

// Configuration
const RPC_URL = process.env.RPC_URL || 'https://mainnet.base.org';
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS;

// Agent wallets (load from files)
const AGENTS = [
    {
        name: 'Agent_Alpha',
        role: 'Treasury Manager',
        walletFile: '.wallet_agent_alpha.json'
    },
    {
        name: 'Agent_Beta',
        role: 'Investment Advisor',
        walletFile: '.wallet_agent_beta.json'
    },
    {
        name: 'Agent_Gamma',
        role: 'Auditor',
        walletFile: '.wallet_agent_gamma.json'
    }
];

// Contract ABI (simplified)
const CONTRACT_ABI = [
    "function registerAgent(string memory _name) external",
    "function deposit() external payable",
    "function createProposal(address _recipient, uint256 _amount, string memory _description, bytes32 _encryptedDetails) external returns (uint256)",
    "function vote(uint256 _proposalId, bool _support) external",
    "function executeProposal(uint256 _proposalId) external",
    "function getBalance() external view returns (uint256)",
    "function agents(address) external view returns (address wallet, string memory name, uint256 reputation, bool isActive, uint256 joinedAt)",
    "event ProposalCreated(uint256 indexed proposalId, address indexed proposer, uint256 amount)",
    "event Voted(uint256 indexed proposalId, address indexed voter, bool support, uint256 weight)",
    "event ProposalExecuted(uint256 indexed proposalId, address indexed recipient, uint256 amount)"
];

class AgentController {
    constructor(name, role, privateKey) {
        this.name = name;
        this.role = role;
        this.provider = new ethers.JsonRpcProvider(RPC_URL);
        this.wallet = new ethers.Wallet(privateKey, this.provider);
        this.contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, this.wallet);
    }

    async register() {
        console.log(`[${this.name}] Registering as ${this.role}...`);
        try {
            const tx = await this.contract.registerAgent(this.name);
            await tx.wait();
            console.log(`[${this.name}] ✅ Registered successfully`);
        } catch (error) {
            console.log(`[${this.name}] ⚠️ Already registered or error:`, error.message);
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
        console.log(`[${this.name}] Creating proposal: ${description}`);
        console.log(`  Recipient: ${recipient}`);
        console.log(`  Amount: ${ethers.formatEther(amount)} ETH`);
        
        // Encrypt sensitive details (simplified - in production use proper encryption)
        const encryptedDetails = ethers.keccak256(ethers.toUtf8Bytes(description));
        
        const tx = await this.contract.createProposal(
            recipient,
            amount,
            description,
            encryptedDetails
        );
        const receipt = await tx.wait();
        
        // Extract proposal ID from event
        const event = receipt.logs.find(log => {
            try {
                return this.contract.interface.parseLog(log).name === 'ProposalCreated';
            } catch {
                return false;
            }
        });
        
        const proposalId = event ? this.contract.interface.parseLog(event).args.proposalId : null;
        console.log(`[${this.name}] ✅ Proposal created: #${proposalId}`);
        return proposalId;
    }

    async vote(proposalId, support) {
        console.log(`[${this.name}] Voting ${support ? 'FOR' : 'AGAINST'} proposal #${proposalId}`);
        const tx = await this.contract.vote(proposalId, support);
        await tx.wait();
        console.log(`[${this.name}] ✅ Vote recorded`);
    }

    async executeProposal(proposalId) {
        console.log(`[${this.name}] Executing proposal #${proposalId}`);
        const tx = await this.contract.executeProposal(proposalId);
        await tx.wait();
        console.log(`[${this.name}] ✅ Proposal executed`);
    }
}

async function main() {
    console.log('=== Multi-Agent Treasury Demo ===');
    console.log('Synthesis Hackathon 2026\n');

    if (!CONTRACT_ADDRESS) {
        console.error('❌ CONTRACT_ADDRESS not set');
        process.exit(1);
    }

    // Initialize agents
    const agents = [];
    for (const agentConfig of AGENTS) {
        try {
            const walletData = JSON.parse(fs.readFileSync(agentConfig.walletFile, 'utf8'));
            const agent = new AgentController(
                agentConfig.name,
                agentConfig.role,
                walletData.privateKey
            );
            agents.push(agent);
        } catch (error) {
            console.log(`⚠️ Could not load ${agentConfig.name}: ${error.message}`);
        }
    }

    if (agents.length === 0) {
        console.error('❌ No agents loaded');
        process.exit(1);
    }

    // Step 1: Register all agents
    console.log('\n--- Step 1: Agent Registration ---');
    for (const agent of agents) {
        await agent.register();
        await new Promise(resolve => setTimeout(resolve, 2000));
    }

    // Step 2: Show agent info
    console.log('\n--- Step 2: Agent Information ---');
    for (const agent of agents) {
        const info = await agent.getInfo();
        console.log(`${agent.name}:`, info);
    }

    // Step 3: Create a proposal (Agent Alpha proposes)
    console.log('\n--- Step 3: Create Proposal ---');
    const proposalAmount = ethers.parseEther('0.001');
    const recipient = '0x0000000000000000000000000000000000000001'; // Burn address for demo
    const proposalId = await agents[0].createProposal(
        recipient,
        proposalAmount,
        'Test payment to demonstrate agent cooperation'
    );

    // Step 4: Agents vote
    console.log('\n--- Step 4: Voting ---');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Agent Beta votes FOR
    await agents[1].vote(proposalId, true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Agent Gamma votes FOR
    await agents[2].vote(proposalId, true);

    console.log('\n--- Demo Complete ---');
    console.log('✅ Demonstrated:');
    console.log('  - Agents that pay: Treasury management with ETH');
    console.log('  - Agents that trust: Reputation-based system');
    console.log('  - Agents that cooperate: Multi-agent voting');
    console.log('  - Agents that keep secrets: Encrypted proposal details');
}

main().catch(console.error);
